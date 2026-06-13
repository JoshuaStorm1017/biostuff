import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("bs-theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark")}catch(e){}})()`;

/** Owner dashboard chrome. Public bio pages render outside this group. */
export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dash min-h-dvh flex flex-col">
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center gap-4">
          <Link href="/dashboard" className="flex items-baseline gap-2 group">
            <span className="font-display font-extrabold text-lg tracking-tight text-ink">
              Bio<span className="text-accent">Stuff</span>
            </span>
            <span className="microtype hidden sm:inline group-hover:text-accent transition-colors">
              your links, un-suspendable
            </span>
          </Link>
          <nav className="ml-auto flex items-center gap-1 text-[0.78rem] font-medium">
            <Link href="/dashboard" className="px-2.5 py-1.5 rounded-md hover:text-accent hover:bg-surface-2 transition-colors">
              Pages
            </Link>
            <Link href="/settings" className="px-2.5 py-1.5 rounded-md hover:text-accent hover:bg-surface-2 transition-colors">
              Settings
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-7">{children}</main>

      <footer className="border-t border-line mt-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 flex flex-wrap items-center gap-x-6 gap-y-1.5">
          <span className="microtype">BioStuff — every feature free · no branding · no commission</span>
          <span className="microtype ml-auto">MIT · self-hosted · privacy-first: no cookies, no raw IPs</span>
        </div>
      </footer>
    </div>
  );
}
