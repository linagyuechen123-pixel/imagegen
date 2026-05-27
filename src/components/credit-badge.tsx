export function CreditBadge({ credits }: { credits?: number }) {
  if (typeof credits !== "number") return null;

  return (
    <span className="rounded-full bg-[#f3d7bd] px-3 py-1 text-sm font-semibold text-[#5b341f]">
      积分 {credits}
    </span>
  );
}
