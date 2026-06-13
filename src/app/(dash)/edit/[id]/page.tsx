import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { profileToDTO, profileInclude } from "@/lib/profiles";
import { getBaseUrl } from "@/lib/base-url";
import { Editor } from "@/components/dash/Editor";

export const dynamic = "force-dynamic";

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await prisma.profile.findUnique({ where: { id }, include: profileInclude });
  if (!profile) notFound();

  const base = await getBaseUrl();
  return <Editor initialProfile={profileToDTO(profile)} baseUrl={base} />;
}
