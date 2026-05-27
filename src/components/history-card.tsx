export type HistoryItem = {
  id: string;
  image_url: string;
  chinese_summary: string;
  final_prompt: string;
  form_values: Record<string, unknown>;
  created_at: string;
};

export function HistoryCard({ item }: { item: HistoryItem }) {
  return (
    <article className="overflow-hidden rounded-2xl bg-[#fffaf3] shadow-lg shadow-[#7b4a2d]/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image_url} alt={item.chinese_summary} className="aspect-square w-full object-cover" />
      <div className="space-y-4 p-5">
        <p className="text-sm text-[#6f5b4c]">{new Date(item.created_at).toLocaleString("zh-CN")}</p>
        <h2 className="text-lg font-bold">{item.chinese_summary}</h2>
        <pre className="max-h-64 overflow-auto rounded-xl bg-[#f6f0e8] p-4 text-xs leading-6 text-[#6f5b4c]">
          {item.final_prompt}
        </pre>
      </div>
    </article>
  );
}
