import { q, dbConfigured } from '@nully/core/db';

export const dynamic = 'force-dynamic';

// Public liveness check: says only whether the database answers. No data is returned.
export async function GET() {
  if (!dbConfigured()) return Response.json({ db: 'not_configured' }, { status: 503 });
  const rows = await q`select 1 as ok from mkt.competitors limit 1`;
  return Response.json({ db: rows ? 'ok' : 'error' }, { status: rows ? 200 : 500 });
}
