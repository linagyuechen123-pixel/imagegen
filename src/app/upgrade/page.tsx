import Link from "next/link";

export default function UpgradePage() {
  return (
    <main className="min-h-screen px-6 py-16 text-[#221a14]">
      <section className="mx-auto max-w-3xl rounded-[2rem] bg-[#fffaf3]/90 p-8 shadow-xl shadow-[#7b4a2d]/10">
        <p className="text-sm font-black uppercase tracking-[0.3em] text-[#9b5b35]">升级入口</p>
        <h1 className="mt-4 font-[var(--font-display)] text-4xl font-black">更多平台积分即将开放。</h1>
        <p className="mt-4 leading-7 text-[#6f5b4c]">
          第一版暂不接真实支付。平台积分只控制本网站使用额度，OpenAI 图片生成费用由你自己的 OpenAI 账号承担。
        </p>
        <Link className="mt-8 inline-flex rounded-full bg-[#221a14] px-6 py-3 font-bold text-white" href="/generate">
          返回生图页
        </Link>
      </section>
    </main>
  );
}
