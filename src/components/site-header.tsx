import Link from "next/link";
import { signOut } from "@/lib/auth/actions";
import { CreditBadge } from "./credit-badge";

export function SiteHeader({ credits, isLoggedIn }: { credits?: number; isLoggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[#ead8c7] bg-[#fffaf3]/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-[#221a14]">
        <Link href="/" className="font-[var(--font-display)] text-xl font-black tracking-tight">
          PromptCanvas
        </Link>
        <div className="flex items-center gap-4 text-sm font-semibold">
          <Link href="/generate">生图</Link>
          {isLoggedIn ? <Link href="/history">历史</Link> : null}
          {isLoggedIn ? <CreditBadge credits={credits} /> : <Link href="/login">登录</Link>}
          {isLoggedIn ? (
            <form action={signOut}>
              <button type="submit">退出</button>
            </form>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
