import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/media/[id] — serve a DB-backed media asset.
 * Used for uploads stored in the database (serverless-safe on Vercel).
 */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset?.data) return new NextResponse("Not found", { status: 404 });

    const buffer = Buffer.from(asset.data, "base64");
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": asset.mime || "application/octet-stream",
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
