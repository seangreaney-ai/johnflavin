import { NextResponse } from "next/server";

// Pings Supabase daily so the free-tier project registers API activity and
// isn't auto-paused after 7 days of inactivity.
//
// The site only uses Supabase Auth (no tables), so the ping goes to the Auth
// service. The REST root (/rest/v1/) is no longer readable with the anon key
// and answers 401, which is why the old ping reported ok:false.
export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json(
      { ok: false, error: "Supabase env vars not set" },
      { status: 500 }
    );
  }

  const headers = { apikey: key, Authorization: `Bearer ${key}` };

  try {
    const [settings, health] = await Promise.all([
      fetch(`${url}/auth/v1/settings`, { headers, cache: "no-store" }),
      fetch(`${url}/auth/v1/health`, { headers, cache: "no-store" }),
    ]);

    const ok = settings.ok && health.ok;
    return NextResponse.json(
      { ok, settings: settings.status, health: health.status },
      { status: ok ? 200 : 502 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "fetch failed" },
      { status: 502 }
    );
  }
}
