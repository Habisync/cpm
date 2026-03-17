import { NextRequest, NextResponse } from "next/server";

const ENGINE_URL = process.env.BEAPI_ENGINE_URL || "https://beapibookingcore.vercel.app";
const ENGINE_KEY = process.env.ENGINE_API_KEY || "";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const res = await fetch(`${ENGINE_URL}/api/reservations/${params.id}/verify-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-engine-key": ENGINE_KEY },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.ok ? 200 : res.status });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
