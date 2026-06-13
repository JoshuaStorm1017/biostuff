# BioStuff

**A free, open-source Linktree alternative.** Your link-in-bio page, self-hosted: full theming,
per-link analytics, email capture, link scheduling, embeds and QR — every feature free, zero
"Made with" branding, no commission on anything you sell, and nobody can suspend your page.
Part of the "Stuff" suite.

A bio page is one page of links. Linktree's free tier still stamps their logo and a "Made with
Linktree" footer on **your** page, hides per-link analytics (you get a total, with no idea which
link converts), and paywalls themes, fonts, email collection and link scheduling behind
$8–$35/month plans — while taking a reported cut on free-plan commerce. And accounts get
suspended without notice, taking the page down with them. BioStuff gives you all of it, free, on
hardware you control, with your brand only and nothing that can be taken away.

## What you get

- **A beautiful public page** at `your-domain.com/your-handle` — avatar, name, bio, a social
  icon row, and your links. Server-rendered, fast, flawless on mobile, and **zero BioStuff
  branding**. The page *is* the product.
- **Full theming, all free** — 10 genuinely distinct presets (not hue swaps) plus complete
  customization: background (solid / gradient / uploaded image), button shape (rounded / pill /
  outline / hard-shadow / square), button + text colors, and 6 font pairings. A **live phone
  preview** in the editor updates as you type.
- **Per-link analytics** (the thing Linktree paywalls) — page views, link clicks, unique
  visitors, click-through rate per link, clicks-and-views-over-time, top referrers, and
  device / browser / country breakdowns. All of it, because there is only one plan.
- **Link scheduling** — give any block an optional start and/or end time; it appears and
  disappears automatically. Great for drops, tours and sales.
- **Email capture** — an optional signup block on your page. Entries are stored locally and
  exportable to CSV anytime. (Linktree paywalls this too.)
- **Embeds** — paste a YouTube, Spotify or Vimeo link and render it as an inline player.
  Plus header and text blocks to organize sections.
- **QR code** for your page, with color customization — download PNG or SVG. Print it on a
  flyer, sticker or table tent.
- **Multiple pages** — one per brand or project, each with its own handle and theme.
- **Animated links**, **archive** (hide a link but keep its stats), **custom OG image** per
  page, and proper **SEO/OG tags** so your page unfurls when shared.
- **No branding, no commission, no suspension. Unlimited everything.**

## Privacy-first analytics (by construction)

- **No cookies.** Visitors are never given one — nothing to consent to.
- **Raw IPs are never stored.** Unique visitors are counted with a salted hash of
  (day + IP + user-agent) that rotates daily and can't be reversed. The IP is discarded.
- **Referrers are reduced to a hostname** — no paths or query strings.
- **User agents are reduced** to device class / browser / OS; the raw string is dropped.
- **No third parties.** Fonts are self-hosted at build time — no runtime requests to Google,
  no CDNs, no beacons, no telemetry.

## BioStuff vs Linktree free

| | Linktree (free) | **BioStuff** |
| --- | --- | --- |
| "Made with" branding on your page | Forced | **None** |
| Per-link click analytics | Paywalled | **Free** |
| Referrer / device / country breakdown | Paywalled | **Free** |
| Themes, fonts, full customization | Mostly paywalled | **Free** |
| Email capture | Paywalled | **Free** |
| Link scheduling | Paywalled | **Free** |
| Commission on commerce | Reported cut taken | **0% — never touches your money** |
| Account suspension risk | Yes | **None — it's your server** |
| Cookies / tracking of your visitors | Yes | **None** |
| Monthly cost | $0–$35+ | **$0, one plan, everything on** |

## Run it

Requires Node 18.18+ (Node 20+ recommended).

```bash
npm install
npm run setup   # creates the SQLite db + seeds a demo page with click history
npm run dev     # http://localhost:3107
```

That's it — zero credentials, zero external services. `setup` prints your local API token and
creates a demo page at **`/demo`** (a musician's link page) with links, an embed, scheduled
links, a social row, email capture on, and 30 days of synthetic page-view + click history, so the
analytics demo instantly. The owner dashboard is at **`/dashboard`**; the default page is served
at **`/`**.

For production:

```bash
npm run build
npm run start   # serves on port 3107
```

Other scripts: `npm test` (vitest: scheduling window, click privacy, embeds, UA, handles, URLs,
theme resolution), `npm run e2e` (full end-to-end flow against a running server — start it first),
`npm run seed` (re-run the idempotent seed).

## Point your own domain

1. Run BioStuff on a server (`npm run build && npm run start`, a systemd unit, a container —
   anything that runs Node). It listens on port 3107.
2. Add a DNS `A`/`CNAME` record for your domain (e.g. `links.yourdomain.com`) pointing at that
   server.
3. Put a reverse proxy in front for HTTPS (Caddy, nginx, Cloudflare Tunnel). Forward the `Host`,
   `X-Forwarded-Proto` and `X-Forwarded-Host` headers — your public URLs, QR codes and OG tags
   pick up your domain automatically. Example Caddyfile:

   ```
   links.yourdomain.com {
       reverse_proxy localhost:3107
   }
   ```

4. Optional: if your proxy sets a visitor-country header (`CF-IPCountry`,
   `X-Vercel-IP-Country`, `CloudFront-Viewer-Country` or `X-Country-Code`), the country
   breakdown lights up — still without storing raw IPs.

Your page now lives at `https://links.yourdomain.com/your-handle`, with your brand only, and no
platform that can take it down.

## API

The dashboard authenticates via same-origin requests, so it needs no token. For scripting, find
your bearer token on the **Settings** page (it lives only in your local database).

```bash
curl -X POST https://links.yourdomain.com/api/profiles/PROFILE_ID/links \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"My site","url":"https://example.com"}'
```

| Endpoint | What it does |
| --- | --- |
| `GET/POST /api/profiles` | list pages / create a page |
| `PATCH/DELETE /api/profiles/:id` | edit (profile + theme) / delete a page |
| `POST /api/profiles/:id/default` | set the page served at `/` |
| `GET/POST /api/profiles/:id/links` | list / add a block (`link`, `header`, `text`, `embed`) |
| `PATCH/DELETE /api/links/:id` | edit / delete a block (enable, schedule, archive…) |
| `POST /api/links/reorder` | `{profileId, order:[id,…]}` — persist a drag-reorder |
| `GET/POST /api/profiles/:id/socials` · `…/socials/:id` | manage the social icon row |
| `GET /api/profiles/:id/analytics?range=30` | aggregated stats |
| `GET /api/profiles/:id/signups?format=csv` | captured emails (JSON or CSV) |
| `GET /api/profiles/:id/qr?format=png\|svg&fg=&bg=` | QR for the page URL |
| `POST /api/upload` | store an image locally (avatar / background / OG) |
| `POST /api/signup` · `POST /api/view` | public: email capture · page-view beacon |

The click path (`GET /c/:linkId`) records the click **after** the response is sent — analytics
never slow the redirect down.

## Stack

Next.js (App Router) + TypeScript + Tailwind + Prisma + SQLite. QR generation is fully local
(vendored `qrcode`). The public page is server-rendered with almost no JavaScript. All your data
lives in a single file at `prisma/dev.db`, with uploaded images in `public/uploads/` — back up by
copying them.

## Out of scope (for now)

A built-in storefront / payments, multi-user accounts and teams, and A/B testing. Future ideas,
not current features.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Josh Storm.
