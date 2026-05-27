import { ApiKeyPanel } from "@/components/api-key-panel";
import { GenerationForm } from "@/components/generation-form";
import { getUserProfile } from "@/lib/auth/get-user-profile";

export default async function GeneratePage() {
  const profile = await getUserProfile();

  return (
    <main className="min-h-screen px-6 py-10 text-[#221a14]">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <section className="rounded-[2rem] bg-[#221a14] p-6 text-white shadow-xl shadow-[#221a14]/20">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#f3d7bd]">当前平台积分</p>
            <p className="mt-2 font-[var(--font-display)] text-6xl font-black">{profile.credits}</p>
            <p className="mt-3 text-sm leading-6 text-[#f8efe7]">
              每生成一张图扣 1 个平台积分。OpenAI API 费用由你的 OpenAI 账号承担。
            </p>
          </section>
          <ApiKeyPanel />
        </div>
        <GenerationForm credits={profile.credits} />
      </div>
    </main>
  );
}
