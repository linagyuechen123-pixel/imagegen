import { createClient } from "@/lib/supabase/server";

export async function ensureHasCredits(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("credits").eq("id", userId).single();

  if (error || !data) {
    throw new Error("profile_not_found");
  }

  if (data.credits < 1) {
    throw new Error("insufficient_credits");
  }

  return data.credits;
}

export async function deductCreditForGeneration(generationId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("deduct_credit_for_generation", { target_generation_id: generationId });

  if (error) {
    throw new Error(error.message);
  }
}
