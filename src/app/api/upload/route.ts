import { NextRequest } from "next/server";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";

/**
 * POST /api/upload — store an image locally (avatar / background / thumbnail /
 * OG image). multipart/form-data with a `file` field. Returns { url }.
 * Local-first: the file lands in public/uploads on your machine.
 */
export async function POST(req: NextRequest) {
  if (!(await isAuthorized(req))) return unauthorized();

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: "Expected multipart/form-data." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ error: "No file provided (field name must be `file`)." }, { status: 400 });
  }

  const result = await saveUpload(file);
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });
  return Response.json({ url: result.url }, { status: 201 });
}
