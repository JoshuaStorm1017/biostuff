/**
 * Tiny vendored user-agent parser — enough for honest analytics
 * (device class / browser / OS) without shipping a fingerprinting lib.
 */
export type ParsedUA = {
  device: "desktop" | "mobile" | "tablet" | "bot" | "other";
  browser: string;
  os: string;
};

const BOT_RE =
  /bot|crawler|spider|crawling|facebookexternalhit|slackbot|twitterbot|discordbot|whatsapp|telegrambot|linkedinbot|embedly|quora link preview|pinterest|vkshare|w3c_validator|headlesschrome|lighthouse|preview|skypeuripreview|bingpreview/i;

export function parseUserAgent(ua: string | null | undefined): ParsedUA {
  const s = (ua ?? "").trim();
  if (!s) return { device: "other", browser: "Unknown", os: "Unknown" };

  // CLI tools & bots first
  if (/curl\//i.test(s)) return { device: "bot", browser: "curl", os: "CLI" };
  if (/wget/i.test(s)) return { device: "bot", browser: "wget", os: "CLI" };
  if (/postman/i.test(s)) return { device: "bot", browser: "Postman", os: "CLI" };
  if (/python-requests|python-urllib/i.test(s))
    return { device: "bot", browser: "Python", os: "CLI" };
  if (/node-fetch|undici|axios|got \(/i.test(s))
    return { device: "bot", browser: "Node.js", os: "CLI" };
  if (BOT_RE.test(s)) return { device: "bot", browser: "Bot", os: "Bot" };

  // OS
  let os = "Unknown";
  if (/windows nt/i.test(s)) os = "Windows";
  else if (/iphone|ipod/i.test(s)) os = "iOS";
  else if (/ipad/i.test(s)) os = "iPadOS";
  else if (/mac os x|macintosh/i.test(s)) os = "macOS";
  else if (/android/i.test(s)) os = "Android";
  else if (/cros/i.test(s)) os = "ChromeOS";
  else if (/linux/i.test(s)) os = "Linux";

  // Browser — order matters (Edge/Opera/Samsung UAs all contain "Chrome")
  let browser = "Unknown";
  if (/edg(e|a|ios)?\//i.test(s)) browser = "Edge";
  else if (/opr\/|opera/i.test(s)) browser = "Opera";
  else if (/samsungbrowser/i.test(s)) browser = "Samsung Internet";
  else if (/firefox\/|fxios\//i.test(s)) browser = "Firefox";
  else if (/brave/i.test(s)) browser = "Brave";
  else if (/vivaldi/i.test(s)) browser = "Vivaldi";
  else if (/duckduckgo/i.test(s)) browser = "DuckDuckGo";
  else if (/crios\//i.test(s)) browser = "Chrome";
  else if (/chrome\//i.test(s)) browser = "Chrome";
  else if (/safari\//i.test(s) && /version\//i.test(s)) browser = "Safari";
  else if (/applewebkit/i.test(s) && /(iphone|ipad|macintosh)/i.test(s))
    browser = "Safari";

  // Device class
  let device: ParsedUA["device"] = "desktop";
  if (/ipad/i.test(s) || (/android/i.test(s) && !/mobile/i.test(s)) || /tablet/i.test(s)) {
    device = "tablet";
  } else if (/mobi|iphone|ipod|android.*mobile|windows phone/i.test(s)) {
    device = "mobile";
  } else if (os === "Unknown" && browser === "Unknown") {
    device = "other";
  }

  return { device, browser, os };
}
