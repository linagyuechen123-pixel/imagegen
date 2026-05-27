import { NextResponse } from "next/server";
import { z } from "zod";
import { deductCreditForGeneration, ensureHasCredits } from "@/lib/credits";
import { generateErrorCodes } from "@/lib/errors";
import { generateImageWithUserKey, mapAspectRatioToImageSize } from "@/lib/image/openai-image";
import { buildImagePrompt } from "@/lib/image/prompt-builder";
import { uploadGeneratedImage } from "@/lib/image/storage";
import { generationFormSchema } from "@/lib/image/types";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

const requestSchema = z.object({
  apiKey: z.string().trim().min(1),
  formValues: generationFormSchema,
});

function errorResponse(code: string, status: number) {
  return NextResponse.json({ ok: false, error: code }, { status });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return errorResponse(generateErrorCodes.unauthorized, 401);

  const body = await request.json().catch(() => null);
  if (!body?.apiKey) return errorResponse(generateErrorCodes.missingApiKey, 400);

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return errorResponse(generateErrorCodes.invalidForm, 400);

  try {
    await ensureHasCredits(user.id);
  } catch {
    return errorResponse(generateErrorCodes.insufficientCredits, 402);
  }

  const { chineseSummary, finalPrompt } = buildImagePrompt(parsed.data.formValues);
  const generationId = crypto.randomUUID();
  let imageBuffer: Buffer;

  try {
    imageBuffer = await generateImageWithUserKey({
      apiKey: parsed.data.apiKey,
      prompt: finalPrompt,
      size: mapAspectRatioToImageSize(parsed.data.formValues.aspectRatio),
    });
  } catch {
    return errorResponse(generateErrorCodes.openaiFailed, 502);
  }

  let uploaded: { imagePath: string; imageUrl: string };

  try {
    uploaded = await uploadGeneratedImage({ userId: user.id, generationId, imageBuffer });
  } catch {
    return errorResponse(generateErrorCodes.storageFailed, 502);
  }

  const service = createServiceRoleClient();
  const { error: historyError } = await service.from("generation_history").insert({
    id: generationId,
    user_id: user.id,
    image_url: uploaded.imageUrl,
    image_path: uploaded.imagePath,
    chinese_summary: chineseSummary,
    final_prompt: finalPrompt,
    form_values: parsed.data.formValues,
    status: "success",
  });

  if (historyError) return errorResponse(generateErrorCodes.historyFailed, 500);

  try {
    await deductCreditForGeneration(generationId);
  } catch {
    return errorResponse(generateErrorCodes.insufficientCredits, 402);
  }

  return NextResponse.json({
    ok: true,
    imageUrl: uploaded.imageUrl,
    chineseSummary,
    finalPrompt,
  });
}
