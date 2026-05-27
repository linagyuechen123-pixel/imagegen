import { HistoryCard, type HistoryItem } from "@/components/history-card";
import { getUserProfile } from "@/lib/auth/get-user-profile";
import { createClient } from "@/lib/supabase/server";

export default async function HistoryPage() {
  const profile = await getUserProfile();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("generation_history")
    .select("id,image_url,chinese_summary,final_prompt,form_values,created_at")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("history_load_failed");
  }

  const items = (data ?? []) as HistoryItem[];

  return (
    <main className="min-h-screen px-6 py-10 text-[#221a14]">
      <section className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.3em] text-[#9b5b35]">生成历史</p>
            <h1 className="mt-3 font-[var(--font-display)] text-4xl font-black">你的作品和专业 prompt</h1>
          </div>
          <p className="rounded-full bg-[#f3d7bd] px-4 py-2 text-sm font-bold">积分 {profile.credits}</p>
        </div>
        {items.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => <HistoryCard key={item.id} item={item} />)}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#fffaf3] p-8 text-[#6f5b4c] shadow-lg shadow-[#7b4a2d]/10">
            还没有生成记录。去生图页创建第一张图片吧。
          </div>
        )}
      </section>
    </main>
  );
}
