import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * "/" → the default bio page if one exists, otherwise the owner dashboard.
 * (The dashboard lives at /dashboard so "/" can resolve to a public page,
 * exactly like Linktree's root behavior.)
 */
export default async function Home() {
  const def = await prisma.profile.findFirst({
    where: { isDefault: true },
    select: { handle: true },
  });
  const fallback = def
    ? def.handle
    : (await prisma.profile.findFirst({ orderBy: { createdAt: "asc" }, select: { handle: true } }))?.handle;

  if (fallback) redirect(`/${fallback}`);
  redirect("/dashboard");
}
