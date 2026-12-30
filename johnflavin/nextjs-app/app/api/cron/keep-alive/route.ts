import { NextResponse } from "next/server";

// Pings Supabase daily so the free-tier project registers activity and isn't
// auto-paused after 7 days of inactivity.
//
// Auth-only pings (/auth/v1/settings, /auth/v1/health) don't count: Supabase's
// pause detector tracks database activity, and this site has no tables to
// query otherwise. The REST call below reads the `_keepalive` heartbeat table
// (a single-row table created for this purpose) so there's a real
// PostgREST/database request alongside the Auth check.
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
    const [settings, health, keepalive] = await Promise.all([
      fetch(`${url}/auth/v1/settings`, { headers, cache: "no-store" }),
      fetch(`${url}/auth/v1/health`, { headers, cache: "no-store" }),
      fetch(`${url}/rest/v1/_keepalive?select=id&limit=1`, {
        headers,
        cache: "no-store",
      }),
    ]);

    const ok = settings.ok && health.ok && keepalive.ok;
    return NextResponse.json(
      {
        ok,
        settings: settings.status,
        health: health.status,
        keepalive: keepalive.status,
      },
      { status: ok ? 200 : 502 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "fetch failed" },
      { status: 502 }
    );
  }
}
