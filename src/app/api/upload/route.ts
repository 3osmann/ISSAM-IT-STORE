import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";

const MAX_SIZE = 3 * 1024 * 1024; // 3 MB (safe under Vercel's request body limit)
const MAX_VIDEO_SIZE = 25 * 1024 * 1024; // 25 MB for demo videos (serverless-safe enough for short clips)
const IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "image/avif",
]);
const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime", "video/ogg"]);

/**
 * POST /api/upload — upload a local image or video (admin only).
 * Serverless-safe: stores the payload in the database (Neon) and
 * serves it through /api/media/[id], so it works on Vercel too.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || !["ADMIN", "MANAGER"].includes(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });

  const isVideo = VIDEO_TYPES.has(file.type);
  if (!IMAGE_TYPES.has(file.type) && !isVideo) return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  if (file.size > (isVideo ? MAX_VIDEO_SIZE : MAX_SIZE)) {
    return NextResponse.json({ error: `File too large (max ${Math.round((isVideo ? MAX_VIDEO_SIZE : MAX_SIZE) / 1024 / 1024)}MB)` }, { status: 400 });
  }

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const asset = await prisma.mediaAsset.create({
      data: {
        name: file.name.replace(/\.[^.]+$/, "") || "upload",
        url: "",
        type: isVideo ? "video" : "image",
        mime: file.type,
        size: file.size,
        data: bytes.toString("base64"),
      },
    });
    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { url: `/api/media/${asset.id}` } });

    return NextResponse.json({ ok: true, url: `/api/media/${asset.id}`, name: file.name, type: asset.type });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
