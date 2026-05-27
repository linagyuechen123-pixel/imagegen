import Link from "next/link";

const useCases = [
  ["电商主图", "把产品、材质、光线和留白一次讲清楚。"],
  ["社媒配图", "快速生成适合封面、活动和内容分发的视觉 brief。"],
  ["创作探索", "用构图、镜头、色调和混合风格稳定控制画面方向。"],
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden text-[#221a14]">
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 md:grid-cols-[1.08fr_0.92fr] md:py-28">
        <div>
          <p className="text-sm font-black uppercase tracking-[0.35em] text-[#9b5b35]">AI image brief builder</p>
          <h1 className="mt-6 max-w-4xl font-[var(--font-display)] text-5xl font-black leading-[0.98] tracking-tight md:text-7xl">
            不用会提示词，也能写出专业生图 brief。
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[#6f5b4c]">
            为电商运营、自媒体创作者和轻量设计用户准备的结构化 AI 图片生成工作台。选择类型、比例、构图、光线、风格和留白，系统自动组装英文专业 prompt。
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="rounded-full bg-[#221a14] px-6 py-3 font-bold text-white shadow-lg shadow-[#221a14]/20" href="/generate">
              开始生成
            </Link>
            <Link className="rounded-full border border-[#221a14] px-6 py-3 font-bold" href="/login">
              注册领 5 积分
            </Link>
          </div>
          <p className="mt-5 text-sm text-[#7f6555]">
            你的 OpenAI API Key 只保存在浏览器本地；平台积分只控制本网站使用额度。
          </p>
        </div>

        <div className="relative rounded-[2rem] bg-[#221a14] p-6 text-white shadow-2xl shadow-[#7b4a2d]/25">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#c56b3c] blur-2xl" />
          <p className="relative text-sm font-bold uppercase tracking-[0.25em] text-[#f3d7bd]">Prompt Preview</p>
          <pre className="relative mt-5 whitespace-pre-wrap rounded-2xl border border-white/10 bg-white/8 p-5 text-sm leading-7 text-[#fff7ef]">
{`Subject: 高端白茶护肤精华
Composition: centered composition; clear whitespace on the right for copy.
Style: realistic commercial photography with minimalist and cinematic accents.
Lighting: soft professional studio lighting.`}
          </pre>
          <div className="relative mt-6 grid gap-3">
            {useCases.map(([title, body]) => (
              <div key={title} className="rounded-2xl bg-white/10 p-4">
                <h2 className="font-bold text-[#f3d7bd]">{title}</h2>
                <p className="mt-1 text-sm text-[#f8efe7]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
