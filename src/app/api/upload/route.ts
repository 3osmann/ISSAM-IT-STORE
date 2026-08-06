import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server";
import { prisma } from "@/lib/prisma";

const MAX_SIZE = 3 * 1024 * 1024; // 3 MB (safe under Vercel's request body limit)
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "image/gif",
  "image/avif",
]);

/**
 * POST /api/upload — upload a local image (admin only).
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
  if (!ALLOWED_TYPES.has(file.type)) return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  if (file.size > MAX_SIZE) return NextResponse.json({ error: "File too large (max 3MB)" }, { status: 400 });

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const asset = await prisma.mediaAsset.create({
      data: {
        name: file.name.replace(/\.[^.]+$/, "") || "upload",
        url: "",
        type: "image",
        mime: file.type,
        size: file.size,
        data: bytes.toString("base64"),
      },
    });
    await prisma.mediaAsset.update({ where: { id: asset.id }, data: { url: `/api/media/${asset.id}` } });

    return NextResponse.json({ ok: true, url: `/api/media/${asset.id}`, name: file.name });
  } catch {
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
