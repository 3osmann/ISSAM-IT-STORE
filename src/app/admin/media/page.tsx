import { prisma } from "@/lib/prisma";
import { MediaManager } from "@/components/admin/media/media-manager";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  return (
    <MediaManager
      assets={assets.map((a) => ({
        id: a.id,
        name: a.name,
        url: a.url,
        type: a.type,
        alt: a.alt,
        createdAt: a.createdAt,
      }))}
    />
  );
}
