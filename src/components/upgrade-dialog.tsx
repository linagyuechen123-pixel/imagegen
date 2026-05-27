import Link from "next/link";

export function UpgradeDialog({ open }: { open: boolean }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <section className="max-w-md rounded-3xl bg-[#fffaf3] p-6 text-[#221a14] shadow-2xl">
        <p className="text-sm font-black uppercase tracking-[0.3em] text-[#9b5b35]">积分不足</p>
        <h2 className="mt-3 text-2xl font-black">你的平台积分已用完。</h2>
        <p className="mt-3 text-sm leading-6 text-[#6f5b4c]">
          第一版暂不接真实支付。平台积分只控制本网站使用额度，OpenAI API 费用仍由你的 OpenAI 账号承担。
        </p>
        <Link className="mt-5 inline-flex rounded-full bg-[#221a14] px-5 py-3 font-bold text-white" href="/upgrade">
          查看升级入口
        </Link>
      </section>
    </div>
  );
}
