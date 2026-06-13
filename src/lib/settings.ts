import { randomBytes } from "crypto";
import { prisma } from "./db";

export const SETTING_API_TOKEN = "api_token";
export const SETTING_VISITOR_SALT = "visitor_salt";

export async function getSetting(key: string): Promise<string | null> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.setting.upsert({
    where: { key },
    create: { key, value },
    update: { value },
  });
}

/** Get the local API token, creating one on first use. */
export async function getApiToken(): Promise<string> {
  const existing = await getSetting(SETTING_API_TOKEN);
  if (existing) return existing;
  const token = `bio_${randomBytes(24).toString("hex")}`;
  await setSetting(SETTING_API_TOKEN, token);
  return token;
}

export async function rotateApiToken(): Promise<string> {
  const token = `bio_${randomBytes(24).toString("hex")}`;
  await setSetting(SETTING_API_TOKEN, token);
  return token;
}

/** Salt used in the (non-reversible) visitor hash. Created on first use. */
export async function getVisitorSalt(): Promise<string> {
  const existing = await getSetting(SETTING_VISITOR_SALT);
  if (existing) return existing;
  const salt = randomBytes(16).toString("hex");
  await setSetting(SETTING_VISITOR_SALT, salt);
  return salt;
}
