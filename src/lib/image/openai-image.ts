import OpenAI from "openai";

const OPENAI_IMAGE_MODEL = "gpt-image-2";

export function mapAspectRatioToImageSize(aspectRatio: string): "1024x1024" | "1536x1024" | "1024x1536" {
  if (aspectRatio === "16:9" || aspectRatio === "4:3") return "1536x1024";
  if (aspectRatio === "9:16" || aspectRatio === "3:4") return "1024x1536";
  return "1024x1024";
}

export async function generateImageWithUserKey({
  apiKey,
  prompt,
  size,
}: {
  apiKey: string;
  prompt: string;
  size: "1024x1024" | "1536x1024" | "1024x1536";
}) {
  const client = new OpenAI({ apiKey });
  const result = await client.images.generate({
    model: OPENAI_IMAGE_MODEL,
    prompt,
    size,
    n: 1,
  });

  const base64 = result.data?.[0]?.b64_json;
  if (!base64) {
    throw new Error("openai_no_image_data");
  }

  return Buffer.from(base64, "base64");
}
