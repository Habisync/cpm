import { NextRequest, NextResponse } from "next/server";

const ENGINE_URL = process.env.BEAPI_ENGINE_URL || "https://beapibookingcore.vercel.app";
const ENGINE_KEY = process.env.ENGINE_API_KEY || "";

export async function GET(
  _req: NextRequest,
  { params }: { params: { invoiceItemId: string; listingId: string } }
) {
  try {
    const res = await fetch(
      `${ENGINE_URL}/api/upsell/${params.invoiceItemId}/${params.listingId}`,
      { headers: { "x-engine-key": ENGINE_KEY }, cache: "no-store" }
    );
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
