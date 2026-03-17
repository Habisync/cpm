import { NextRequest, NextResponse } from "next/server";

const ENGINE_URL = process.env.BEAPI_ENGINE_URL || "https://beapibookingcore.vercel.app";
const ENGINE_KEY = process.env.ENGINE_API_KEY || "";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query") || "";
    const url = `${ENGINE_URL}/api/listings/cities${query ? `?query=${encodeURIComponent(query)}` : ""}`;
    const res = await fetch(url, {
      headers: { "x-engine-key": ENGINE_KEY },
      next: { revalidate: 300 },
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
