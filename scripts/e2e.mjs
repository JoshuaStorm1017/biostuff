// End-to-end acceptance flow against the real app (dev server on :3107).
// Mirrors the SPEC acceptance: create profile -> add links + reorder -> public
// page renders with theme -> click a link (records + 302s) -> analytics reflect
// it (per-link counts, referrer, device) -> scheduling window (past end hidden,
// future start hidden) -> email capture stores + CSV export -> QR downloads ->
// OG tags present.
//
// Run the dev server first (npm run dev), then: npm run e2e

const BASE = process.env.BASE_URL || "http://localhost:3107";
let pass = 0;
let fail = 0;

// The write API is owner-only. The dashboard authenticates via same-origin
// browser headers; a script authenticates with the local bearer token. We read
// it straight from the local SQLite db (it's on this machine) so the harness
// needs zero manual setup — exactly the suite's zero-credentials promise.
let TOKEN = process.env.BIOSTUFF_TOKEN || "";
async function loadToken() {
  if (TOKEN) return;
  try {
    const { PrismaClient } = await import("@prisma/client");
    const prisma = new PrismaClient();
    const row = await prisma.setting.findUnique({ where: { key: "api_token" } });
    await prisma.$disconnect();
    if (row?.value) TOKEN = row.value;
  } catch (e) {
    console.error("Could not read API token from db:", e.message);
  }
}
const authHeader = () => (TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {});

function check(name, cond, detail = "") {
  if (cond) {
    pass++;
    console.log(`  ok  ${name}`);
  } else {
    fail++;
    console.log(`FAIL  ${name} ${detail}`);
  }
}

async function j(method, path, body, headers = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...authHeader(), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, headers: res.headers };
}

const uniq = `e2e${Date.now().toString(36)}`;
const DAY = 24 * 60 * 60 * 1000;

const main = async () => {
  console.log(`== BioStuff e2e against ${BASE} ==`);
  await loadToken();
  check("loaded local API token", Boolean(TOKEN), "(is the db seeded? run npm run setup)");

  // ——— 1. create a profile ———
  console.log("== 1. create profile ==");
  const created = await j("POST", "/api/profiles", {
    handle: uniq,
    displayName: "E2E Tester",
    themePreset: "ocean",
  });
  check("create profile (201)", created.status === 201 && created.data.profile?.id, JSON.stringify(created.data).slice(0, 140));
  const pid = created.data.profile.id;
  check("handle stored lowercase", created.data.profile.handle === uniq);
  check("theme applied", created.data.profile.themePreset === "ocean");

  // reserved + duplicate handle rejected
  const reserved = await j("POST", "/api/profiles", { handle: "api" });
  check("reject reserved handle (400)", reserved.status === 400);
  const dupe = await j("POST", "/api/profiles", { handle: uniq });
  check("reject duplicate handle (400)", dupe.status === 400);

  // ——— 2. profile fields + theme update ———
  console.log("== 2. update profile + theme ==");
  const upd = await j("PATCH", `/api/profiles/${pid}`, {
    bio: "Testing the whole flow.",
    buttonStyle: "pill",
    textColor: "#ffffff",
    emailCapture: true,
    emailCaptureTitle: "Subscribe",
  });
  check("patch profile (200)", upd.status === 200 && upd.data.profile.bio === "Testing the whole flow.");
  check("button style override saved", upd.data.profile.buttonStyle === "pill");
  check("email capture enabled", upd.data.profile.emailCapture === true);
  const badTheme = await j("PATCH", `/api/profiles/${pid}`, { themePreset: "not-a-theme" });
  check("reject unknown theme (400)", badTheme.status === 400);

  // ——— 3. add links + blocks ———
  console.log("== 3. add links + blocks ==");
  const header = await j("POST", `/api/profiles/${pid}/links`, { kind: "header", title: "Links" });
  check("add header block (201)", header.status === 201 && header.data.link.kind === "header");

  const l1 = await j("POST", `/api/profiles/${pid}/links`, { title: "My site", url: "example.com", emoji: "🌐" });
  check("add link, bare domain normalized to https", l1.status === 201 && l1.data.link.url === "https://example.com/");
  const link1Id = l1.data.link.id;

  const l2 = await j("POST", `/api/profiles/${pid}/links`, { title: "Second", url: "https://example.org/page" });
  check("add second link (201)", l2.status === 201);
  const link2Id = l2.data.link.id;

  const l3 = await j("POST", `/api/profiles/${pid}/links`, { title: "Third", url: "https://example.net" });
  check("add third link (201)", l3.status === 201);
  const link3Id = l3.data.link.id;

  // embed (valid + invalid)
  const embed = await j("POST", `/api/profiles/${pid}/links`, {
    kind: "embed",
    title: "Video",
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  });
  check("add YouTube embed → provider detected", embed.status === 201 && embed.data.link.embedProvider === "youtube");
  const badEmbed = await j("POST", `/api/profiles/${pid}/links`, { kind: "embed", title: "Nope", url: "https://example.com" });
  check("reject non-embeddable embed (400)", badEmbed.status === 400);

  // invalid url rejected
  const badUrl = await j("POST", `/api/profiles/${pid}/links`, { title: "Bad", url: "not a url" });
  check("reject invalid link url (400)", badUrl.status === 400);

  // ——— 4. reorder links ———
  console.log("== 4. reorder links ==");
  // current order: header, link1, link2, link3, embed → move link3 to front
  const order = [link3Id, link1Id, link2Id, embed.data.link.id, header.data.link.id];
  const reorder = await j("POST", "/api/links/reorder", { profileId: pid, order });
  check("reorder accepted (200)", reorder.status === 200);
  const afterReorder = await j("GET", `/api/profiles/${pid}/links`);
  const ids = afterReorder.data.links.map((l) => l.id);
  check("order persisted (link3 first)", ids[0] === link3Id, JSON.stringify(ids).slice(0, 120));

  // ——— 5. scheduling window ———
  console.log("== 5. scheduling window ==");
  const future = await j("POST", `/api/profiles/${pid}/links`, {
    title: "Future drop",
    url: "https://example.com/future",
    startsAt: new Date(Date.now() + 5 * DAY).toISOString(),
  });
  check("future-scheduled link created, state=scheduled", future.status === 201 && future.data.link.state === "scheduled");
  check("future link not live", future.data.link.live === false);

  const ended = await j("POST", `/api/profiles/${pid}/links`, {
    title: "Past promo",
    url: "https://example.com/past",
    endsAt: new Date(Date.now() - 1 * DAY).toISOString(),
  });
  check("ended link created, state=ended", ended.status === 201 && ended.data.link.state === "ended");
  check("ended link not live", ended.data.link.live === false);

  const window = await j("POST", `/api/profiles/${pid}/links`, {
    title: "Active window",
    url: "https://example.com/window",
    startsAt: new Date(Date.now() - 1 * DAY).toISOString(),
    endsAt: new Date(Date.now() + 1 * DAY).toISOString(),
  });
  check("in-window link is live", window.status === 201 && window.data.link.live === true);

  // bad window (end before start)
  const badWindow = await j("POST", `/api/profiles/${pid}/links`, {
    title: "Bad window",
    url: "https://example.com/bw",
    startsAt: new Date(Date.now() + 2 * DAY).toISOString(),
    endsAt: new Date(Date.now() + 1 * DAY).toISOString(),
  });
  check("reject end-before-start (400)", badWindow.status === 400);

  // ——— 6. public page renders with theme + live links only ———
  console.log("== 6. public page render ==");
  const pubRes = await fetch(`${BASE}/${uniq}`);
  const html = await pubRes.text();
  check("public page 200", pubRes.status === 200);
  check("renders display name", html.includes("E2E Tester"));
  check("renders a live link (My site)", html.includes("My site"));
  check("renders the header block (Links)", html.includes(">Links<") || html.includes("Links"));
  check("future link hidden from page", !html.includes("Future drop"));
  check("ended link hidden from page", !html.includes("Past promo"));
  check("active-window link shown", html.includes("Active window"));
  check("click goes through /c/<id> redirect", html.includes(`/c/${link3Id}`));
  check("NO BioStuff branding on public page", !/made with biostuff/i.test(html) && !/biostuff/i.test(html));
  check("email capture block present", html.includes("Subscribe"));

  // OG / SEO tags
  check("has og:title", /property="og:title"/.test(html));
  check("has og:image", /property="og:image"/.test(html));
  check("has twitter:card", /name="twitter:card"/.test(html));
  check("has canonical", /rel="canonical"/.test(html));

  // ——— 7. click records + 302s ———
  console.log("== 7. click redirect records ==");
  const clickRes = await fetch(`${BASE}/c/${link1Id}`, {
    redirect: "manual",
    headers: { referer: "https://t.co/abc", "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1" },
  });
  check("click 302", clickRes.status === 302);
  check("redirects to target", clickRes.headers.get("location") === "https://example.com/");
  check("no-store on redirect", /no-store/.test(clickRes.headers.get("cache-control") || ""));

  // disabled/ended link refuses to redirect to target (sends home)
  const clickEnded = await fetch(`${BASE}/c/${ended.data.link.id}`, { redirect: "manual" });
  check("ended link click does NOT 302 to target", clickEnded.headers.get("location") !== "https://example.com/past");

  // a couple more clicks for analytics
  for (let i = 0; i < 3; i++) {
    await fetch(`${BASE}/c/${link1Id}`, {
      redirect: "manual",
      headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/120.0", referer: "https://www.google.com/" },
    });
  }
  await fetch(`${BASE}/c/${link2Id}`, { redirect: "manual", headers: { "user-agent": "curl/8.0" } });

  // record a page view too
  await j("POST", "/api/view", { handle: uniq }, { "user-agent": "Mozilla/5.0 (iPhone) Safari", referer: "https://instagram.com/" });

  // give deferred writes a moment to flush
  await new Promise((r) => setTimeout(r, 700));

  // ——— 8. analytics reflect the clicks ———
  console.log("== 8. analytics ==");
  const an = await j("GET", `/api/profiles/${pid}/analytics?range=30`);
  check("analytics 200", an.status === 200);
  const a = an.data.analytics;
  check("total clicks >= 4", a.totals.clicks >= 4, `clicks=${a.totals.clicks}`);
  const link1Stat = a.links.find((l) => l.id === link1Id);
  check("per-link count for link1 >= 4", link1Stat && link1Stat.clicks >= 4, JSON.stringify(link1Stat));
  check("referrers include google.com", a.referrers.some((r) => r.name === "google.com"), JSON.stringify(a.referrers));
  check("devices include mobile", a.devices.some((d) => d.name === "mobile"));
  check("page views >= 1", a.totals.views >= 1, `views=${a.totals.views}`);
  // denormalized counter also bumped
  const linkAfter = await j("GET", `/api/profiles/${pid}/links`);
  const l1After = linkAfter.data.links.find((l) => l.id === link1Id);
  check("denormalized clickCount bumped", l1After.clickCount >= 4, `count=${l1After.clickCount}`);

  // ——— 9. email capture + CSV export ———
  console.log("== 9. email capture ==");
  const sub1 = await j("POST", "/api/signup", { handle: uniq, email: "fan@example.com" });
  check("signup stored (200)", sub1.status === 200 && sub1.data.ok);
  const subDupe = await j("POST", "/api/signup", { handle: uniq, email: "fan@example.com" });
  check("duplicate signup idempotent", subDupe.status === 200 && subDupe.data.alreadySubscribed === true);
  const subBad = await j("POST", "/api/signup", { handle: uniq, email: "nope" });
  check("reject invalid email (400)", subBad.status === 400);

  const csvRes = await fetch(`${BASE}/api/profiles/${pid}/signups?format=csv`, { headers: authHeader() });
  const csv = await csvRes.text();
  check("CSV content-type", (csvRes.headers.get("content-type") || "").includes("text/csv"));
  check("CSV has header + the email", csv.includes("email,subscribed_at") && csv.includes("fan@example.com"));

  // signup refused when capture is off
  const off = await j("POST", "/api/profiles", { handle: `${uniq}off` });
  await j("POST", "/api/signup", { handle: `${uniq}off`, email: "x@example.com" }).then((r) =>
    check("signup refused when capture off (400)", r.status === 400)
  );

  // ——— 10. QR ———
  console.log("== 10. QR ==");
  const qrSvg = await fetch(`${BASE}/api/profiles/${pid}/qr?format=svg`);
  const svg = await qrSvg.text();
  check("QR svg content-type", (qrSvg.headers.get("content-type") || "").includes("image/svg"));
  check("QR svg looks like SVG", svg.trim().startsWith("<svg") || svg.includes("<svg"));
  const qrPng = await fetch(`${BASE}/api/profiles/${pid}/qr?format=png&size=512`);
  const pngBuf = new Uint8Array(await qrPng.arrayBuffer());
  check("QR png content-type", (qrPng.headers.get("content-type") || "").includes("image/png"));
  check("QR png has PNG magic bytes", pngBuf[0] === 0x89 && pngBuf[1] === 0x50 && pngBuf[2] === 0x4e && pngBuf[3] === 0x47);

  // ——— 11. enable/disable + archive ———
  console.log("== 11. enable/disable + archive ==");
  const disable = await j("PATCH", `/api/links/${link2Id}`, { enabled: false });
  check("disable link → state disabled", disable.status === 200 && disable.data.link.state === "disabled");
  const archive = await j("PATCH", `/api/links/${link3Id}`, { archived: true });
  check("archive link → not live, stats kept", archive.data.link.archived === true && archive.data.link.live === false);
  const pubAfter = await (await fetch(`${BASE}/${uniq}`)).text();
  check("disabled link hidden from page", !pubAfter.includes(">Second<"));

  // ——— 12. socials ———
  console.log("== 12. socials ==");
  const soc = await j("POST", `/api/profiles/${pid}/socials`, { platform: "instagram", url: "instagram.com/you" });
  check("add social (201)", soc.status === 201 && soc.data.social.platform === "instagram");
  const socEmail = await j("POST", `/api/profiles/${pid}/socials`, { platform: "email", url: "hi@example.com" });
  check("email social → mailto", socEmail.status === 201 && socEmail.data.social.url === "mailto:hi@example.com");
  const socBad = await j("POST", `/api/profiles/${pid}/socials`, { platform: "myspace", url: "https://x.com" });
  check("reject unknown platform (400)", socBad.status === 400);

  // ——— 13. auth guard ———
  console.log("== 13. auth ==");
  const noAuth = await fetch(`${BASE}/api/profiles`, { headers: { origin: "https://evil.example", host: "localhost:3107" } });
  check("cross-origin write API blocked (401)", noAuth.status === 401);

  // ——— 14. cleanup ———
  console.log("== 14. cleanup ==");
  const del = await j("DELETE", `/api/profiles/${pid}`);
  check("delete profile (200)", del.status === 200);
  await j("DELETE", `/api/profiles/${off.data.profile.id}`);
  const gone = await fetch(`${BASE}/${uniq}`);
  check("public page 404 after delete", gone.status === 404);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
};

main().catch((e) => {
  console.error("e2e crashed:", e);
  process.exit(1);
});
