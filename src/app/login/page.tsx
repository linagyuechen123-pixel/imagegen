import { signIn, signUp } from "@/lib/auth/actions";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const errorMessage =
    params.error === "invalid_credentials"
      ? "邮箱或密码不正确，请检查后再试。"
      : params.error === "signup_failed"
        ? "注册失败，请换一个邮箱或稍后再试。"
        : "";

  return (
    <main className="min-h-screen px-6 py-12 text-[#221a14]">
      <section className="mx-auto grid max-w-5xl gap-8 rounded-[2rem] bg-[#fffaf3]/85 p-8 shadow-xl shadow-[#7b4a2d]/10 md:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.3em] text-[#9b5b35]">登录后开始生成</p>
          <h1 className="mt-4 font-[var(--font-display)] text-4xl font-black leading-tight">注册送 5 个平台积分。</h1>
          <p className="mt-4 text-base leading-7 text-[#6f5b4c]">
            你的 OpenAI API Key 只保存在浏览器本地，平台不保存你的 Key。OpenAI 生成费用由你自己的 OpenAI 账号承担。
          </p>
        </div>
        <div className="space-y-6">
          {errorMessage ? <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{errorMessage}</p> : null}
          <form action={signIn} className="space-y-4 rounded-2xl border border-[#ead8c7] bg-white p-5">
            <h2 className="text-xl font-bold">登录</h2>
            <input className="w-full rounded-xl border p-3" name="email" type="email" placeholder="邮箱" required />
            <input className="w-full rounded-xl border p-3" name="password" type="password" placeholder="密码" required minLength={6} />
            <button className="w-full rounded-xl bg-[#221a14] px-4 py-3 font-bold text-white" type="submit">登录</button>
          </form>
          <form action={signUp} className="space-y-4 rounded-2xl border border-[#ead8c7] bg-white p-5">
            <h2 className="text-xl font-bold">注册</h2>
            <input className="w-full rounded-xl border p-3" name="email" type="email" placeholder="邮箱" required />
            <input className="w-full rounded-xl border p-3" name="password" type="password" placeholder="至少 6 位密码" required minLength={6} />
            <button className="w-full rounded-xl bg-[#c56b3c] px-4 py-3 font-bold text-white" type="submit">注册并领取 5 积分</button>
          </form>
        </div>
      </section>
    </main>
  );
}
