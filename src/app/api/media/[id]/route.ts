import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/media/[id] — serve a DB-backed media asset.
 * Used for uploads stored in the database (serverless-safe on Vercel).
 * Supports HTTP Range requests so videos can seek and play progressively.
 */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset?.data) return new NextResponse("Not found", { status: 404 });

    const buffer = Buffer.from(asset.data, "base64");
    const total = buffer.length;
    const rangeHeader = req.headers.get("range");
    const type = asset.mime || "application/octet-stream";

    if (rangeHeader) {
      const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
      if (!match) return new NextResponse("Invalid range", { status: 416, headers: { "Content-Range": `bytes */${total}` } });

      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? parseInt(match[2], 10) : total - 1;
      if (Number.isNaN(start) || start >= total || end < start) {
        return new NextResponse("Range not satisfiable", { status: 416, headers: { "Content-Range": `bytes */${total}` } });
      }

      const chunk = buffer.subarray(start, Math.min(end, total - 1) + 1);
      return new NextResponse(chunk, {
        status: 206,
        headers: {
          "Content-Type": type,
          "Content-Length": String(chunk.length),
          "Content-Range": `bytes ${start}-${start + chunk.length - 1}/${total}`,
          "Accept-Ranges": "bytes",
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(total),
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
