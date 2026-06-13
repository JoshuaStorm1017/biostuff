import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getProfileAnalytics } from "@/lib/analytics";
import { AnalyticsView } from "@/components/dash/AnalyticsView";

export const dynamic = "force-dynamic";

const DEFAULT_RANGE = 30;

export default async function AnalyticsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await prisma.profile.findUnique({
    where: { id },
    select: { id: true, handle: true, displayName: true },
  });
  if (!profile) notFound();

  const analytics = await getProfileAnalytics(id, DEFAULT_RANGE);

  return (
    <AnalyticsView
      profileId={profile.id}
      handle={profile.handle}
      displayName={profile.displayName}
      initial={analytics}
      initialRange={DEFAULT_RANGE}
    />
  );
}
