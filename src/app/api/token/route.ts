import { NextRequest } from "next/server";
import { rotateApiToken } from "@/lib/settings";
import { isAuthorized, unauthorized } from "@/lib/auth";

/** POST /api/token — rotate the local API token. */
export async function POST(req: NextRequest) {
  if (!(await isAuthorized(req))) return unauthorized();
  const token = await rotateApiToken();
  return Response.json({ token });
}
