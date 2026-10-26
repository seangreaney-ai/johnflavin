import { NextResponse } from "next/server";

// Pings the Supabase REST gateway so the free-tier project registers API
// activity and isn't auto-paused after 7 days of inactivity.
export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { ok: false, error: "Supabase env vars not set" },
      { status: 500 }
    );
  }

  const res = await fetch(`${url}/rest/v1/`, {
    headers: { apikey: key },
  });

  return NextResponse.json({ ok: res.ok, status: res.status });
}
