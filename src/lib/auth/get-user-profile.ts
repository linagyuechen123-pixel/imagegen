import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type UserProfile = {
  id: string;
  email: string;
  credits: number;
};

export async function getUserProfile(): Promise<UserProfile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id,email,credits")
    .eq("id", user.id)
    .single();

  if (error || !data) {
    throw new Error("profile_not_found");
  }

  return data;
}
