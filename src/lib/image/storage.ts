import { createServiceRoleClient } from "@/lib/supabase/server";

export async function uploadGeneratedImage({
  userId,
  generationId,
  imageBuffer,
}: {
  userId: string;
  generationId: string;
  imageBuffer: Buffer;
}) {
  const supabase = createServiceRoleClient();
  const imagePath = `generated/${userId}/${generationId}.png`;
  const { error } = await supabase.storage.from("generated-images").upload(imagePath, imageBuffer, {
    contentType: "image/png",
    upsert: false,
  });

  if (error) {
    throw new Error("storage_upload_failed");
  }

  const { data } = supabase.storage.from("generated-images").getPublicUrl(imagePath);
  return { imagePath, imageUrl: data.publicUrl };
}
