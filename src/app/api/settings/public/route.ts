import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

/** GET /api/settings/public — non-sensitive settings for client components. */
export async function GET() {
  const all = await getSettings();
  const { shipping, taxes, currency, social, contact, store } = all;
  return NextResponse.json({
    settings: { shipping, taxes, currency, social, contact, store },
  });
}
