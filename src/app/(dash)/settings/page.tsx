import { getApiToken } from "@/lib/settings";
import { getBaseUrl } from "@/lib/base-url";
import { TokenPanel } from "@/components/dash/TokenPanel";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const token = await getApiToken();
  const base = await getBaseUrl();

  return (
    <div className="anim-rise max-w-3xl">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink mb-1">Settings</h1>
      <p className="text-sm text-muted mb-6">Instance-wide settings for your self-hosted BioStuff.</p>

      {/* the manifesto — say it loudly, per the product's reason to exist */}
      <section className="card p-5 mb-5">
        <h2 className="font-display font-bold text-ink mb-3">Why this is different</h2>
        <ul className="space-y-2.5 text-sm">
          {[
            ["No forced branding", "Your page carries your brand only — no “Made with” footer, ever."],
            ["Every feature is free", "Themes, fonts, per-link analytics, email capture, scheduling, QR — all of it, no plan gates."],
            ["No commission", "Whatever you sell or link to, BioStuff takes 0%. It never touches your money."],
            ["Un-suspendable", "It runs on your machine. No account, no platform that can take your page down."],
            ["Privacy-first", "No cookies. Raw IPs are never stored — unique visitors are a salted daily hash."],
          ].map(([title, body]) => (
            <li key={title} className="flex gap-2.5">
              <span className="text-live mt-0.5 shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <span>
                <span className="font-semibold text-ink">{title}.</span>{" "}
                <span className="text-ink-soft">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5 mb-5">
        <h2 className="font-display font-bold text-ink mb-3">API token</h2>
        <TokenPanel initialToken={token} />
        <div className="mt-4 pt-4 border-t border-line">
          <p className="text-xs text-muted mb-2">Example: create a link block on your default page from a script.</p>
          <pre className="text-xs font-mono bg-surface-2 rounded-lg p-3 overflow-x-auto text-ink-soft">
{`curl -X POST ${base}/api/profiles/PROFILE_ID/links \\
  -H "Authorization: Bearer ${token.slice(0, 7)}…" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"My site","url":"https://example.com"}'`}
          </pre>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-display font-bold text-ink mb-2">Your data</h2>
        <p className="text-sm text-ink-soft">
          Everything lives in a single SQLite file at <code className="font-mono text-xs bg-surface-2 px-1.5 py-0.5 rounded">prisma/dev.db</code>{" "}
          and uploaded images in <code className="font-mono text-xs bg-surface-2 px-1.5 py-0.5 rounded">public/uploads/</code>.
          Back up by copying them. No telemetry leaves this machine.
        </p>
      </section>
    </div>
  );
}
