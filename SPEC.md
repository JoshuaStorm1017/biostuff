# BioStuff — Spec

**A free, open-source Linktree alternative.** Your link-in-bio page, self-hosted: full theming,
per-link analytics, email capture, link scheduling, QR — every feature free, zero "Made with"
branding, no commission, and nobody can suspend your page. Part of Josh Storm's "Stuff" suite
(SnagStuff already public). PUBLIC after QA.

## Why it exists (the pain we kill)
Linktree free forces their logo + "Made with Linktree" footer on YOUR page, hides per-link
analytics (you get a total count, no idea which link converts), paywalls themes/fonts, email
collection, and link scheduling behind $8–$35/mo plans, takes a 12% cut on free-plan sales —
and accounts get suspended without notice, taking the page down with them. A bio page is one
page of links. BioStuff: self-hosted, every feature on, your brand only, un-suspendable.

## Stack
Next.js (App Router) + TypeScript + Tailwind + Prisma + SQLite. QR via vendored lib. Zero
credentials: `npm install && npm run setup && npm run dev`. Local-first, no telemetry. The
public page must be fast (SSR, minimal JS) and look flawless on mobile — it IS the product.

## Core (must-ship)
- **Profile:** avatar (upload, stored locally), display name, bio, social icon row
  (X/Instagram/TikTok/YouTube/GitHub/LinkedIn/email/custom URL).
- **Links:** CRUD, drag to reorder, title + URL + optional emoji/thumbnail, enable/disable.
- **Public page** at `/[handle]` (and `/` redirects to the default profile): avatar, name, bio,
  social row, the links — clean, fast, mobile-flawless, zero BioStuff branding.
- **Themes:** preset themes (≥8, genuinely distinct: colors, gradients, button shapes —
  rounded/pill/outline/shadow, font pairings) + custom: background (color/gradient/image),
  button style/color/text color, font. Live preview in the editor.
- **Per-link analytics** (the thing Linktree paywalls): clicks per link over time, page views,
  CTR per link, referrers, device/browser breakdown — privacy-first (no raw IPs, no cookies).
  Click-through via `/c/[linkId]` redirect that records then 302s.
- **QR code** for the page (download PNG/SVG).
- **SEO/OG:** title/description/OG image so the page unfurls properly when shared.
- Seed a demo profile with links + synthetic click history so it demos instantly.

## Above and beyond (build these too)
- **Link scheduling** (paywalled in Linktree): optional start/end datetime per link — appears/
  disappears automatically.
- **Email capture block** (paywalled in Linktree): optional signup block on the page; entries
  stored + CSV export.
- **Embed blocks:** YouTube/Spotify/Vimeo links can render as inline players; plus header/text
  divider blocks to organize sections.
- **Multiple profiles/pages** (one per brand/project), each with its own handle + theme.
- **Animated link styles** (subtle attention animation, optional per link).
- **Archive** links (keep stats, hide from page); restore anytime.
- **Custom OG image** upload per profile.
- README documents pointing a custom domain. No commission, no branding, no suspension — say
  it loudly in README + dashboard.

## Out of scope
Payments/storefront, multi-user accounts/teams, A/B testing. Note as future.

## Acceptance
1. `npm run build` clean; end-to-end via the real app/APIs: create profile → add links +
   reorder → public page renders all of it with the selected theme → click a link → records +
   302s to target → analytics reflect it (per-link counts, referrer, device) → schedule a link
   with a past end date → it's gone from the public page (and a future start date isn't shown
   yet) → email capture stores + CSV exports → QR downloads → OG tags present. Tests for click
   recording and the scheduling window logic.
2. Public page is genuinely beautiful on mobile, fast, and contains zero BioStuff branding;
   the ≥8 preset themes are actually distinct (not hue swaps).
3. README: "free Linktree alternative," self-hosted/un-suspendable, every-feature-free table
   vs Linktree, run steps, custom-domain pointer. MIT LICENSE (Copyright (c) 2026 Josh Storm).
4. `git init` + local commit, author JoshuaStorm1017. NO remote, NO push (handled after QA).

> NOTE for the builder: this is a FRESH build (empty dir). Build it fully to the bar above.
