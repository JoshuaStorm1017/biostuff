import Link from "next/link";
import { prisma } from "@/lib/db";
import { getBaseUrl } from "@/lib/base-url";
import { getTheme } from "@/lib/themes";
import { fmtNumber } from "@/lib/format";
import { CreatePageButton } from "@/components/dash/CreatePageButton";
import type { ProfileSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const base = await getBaseUrl();
  const profiles = await prisma.profile.findMany({
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
    include: {
      _count: { select: { links: true, views: true } },
      links: { select: { clickCount: true } },
    },
  });

  const summaries: ProfileSummary[] = profiles.map((p) => ({
    id: p.id,
    handle: p.handle,
    displayName: p.displayName,
    avatar: p.avatar,
    isDefault: p.isDefault,
    themePreset: p.themePreset,
    linkCount: p._count.links,
    viewCount: p._count.views,
    clickCount: p.links.reduce((s, l) => s + l.clickCount, 0),
  }));

  return (
    <div className="anim-rise">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">Your pages</h1>
          <p className="text-sm text-muted mt-0.5">
            Every feature on, your brand only — no &ldquo;Made with&rdquo; footer, no commission, nobody can suspend it.
          </p>
        </div>
        <CreatePageButton />
      </div>

      {summaries.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl mb-3">🔗</div>
          <h2 className="font-display text-lg font-bold text-ink">No pages yet</h2>
          <p className="text-sm text-muted mt-1 mb-5 max-w-sm mx-auto">
            Create your first link-in-bio page. Pick a handle, choose a theme, add your links — it goes
            live instantly at <span className="font-mono text-ink-soft">{base.replace(/^https?:\/\//, "")}/your-handle</span>.
          </p>
          <CreatePageButton />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {summaries.map((p) => {
            const theme = getTheme(p.themePreset);
            return (
              <div key={p.id} className="card overflow-hidden flex flex-col">
                {/* theme swatch header */}
                <div
                  className="h-20 relative"
                  style={{ background: theme.background }}
                  aria-hidden="true"
                >
                  {p.isDefault ? (
                    <span className="absolute top-2 right-2 chip chip-accent text-[0.62rem]">default</span>
                  ) : null}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 -mt-9 mb-2">
                    {p.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.avatar}
                        alt=""
                        className="w-12 h-12 rounded-full object-cover border-2 border-surface shadow"
                      />
                    ) : (
                      <div
                        className="w-12 h-12 rounded-full border-2 border-surface shadow flex items-center justify-center text-sm font-bold"
                        style={{ background: theme.surface, color: theme.text }}
                      >
                        {(p.displayName || p.handle).slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="font-semibold text-ink truncate">{p.displayName || `@${p.handle}`}</div>
                  <a
                    href={`/${p.handle}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-mono text-accent hover:underline truncate"
                  >
                    /{p.handle}
                  </a>

                  <div className="grid grid-cols-3 gap-2 my-4 text-center">
                    <Stat label="links" value={p.linkCount} />
                    <Stat label="views" value={p.viewCount} />
                    <Stat label="clicks" value={p.clickCount} />
                  </div>

                  <div className="mt-auto flex gap-2">
                    <Link href={`/edit/${p.id}`} className="btn btn-accent btn-sm flex-1">
                      Edit
                    </Link>
                    <Link href={`/analytics/${p.id}`} className="btn btn-ghost btn-sm flex-1">
                      Analytics
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="font-display text-lg font-bold text-ink leading-none">{fmtNumber(value)}</div>
      <div className="microtype mt-1">{label}</div>
    </div>
  );
}
