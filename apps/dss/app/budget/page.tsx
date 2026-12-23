import { q, dbConfigured } from '@nully/core/db';
import { Shell } from '@nully/core/ui';
import { NAV } from '../nav';
import { WhatIf } from './whatif';

export const dynamic = 'force-dynamic';

type Cpa = { platform: string; spend: string; subs: string };

export default async function Page() {
  // Actual cost per new subscriber per paid platform, last 30 days, when data exists.
  const rows = dbConfigured()
    ? await q<Cpa>`select c.platform,
        sum(value) filter (where metric = 'spend_ils')::text spend,
        sum(value) filter (where metric = 'subs_new')::text subs
      from mkt.metrics_daily m join mkt.channels c on c.id = m.channel_id
      where c.mode = 'paid' and m.day >= current_date - 30 group by c.platform`
    : null;
  const actual: Record<string, number> = {};
  for (const r of rows ?? []) if (Number(r.subs) > 0) actual[r.platform] = Number(r.spend) / Number(r.subs);
  return (
    <Shell title="DSS · מה אם" nav={NAV}>
      <WhatIf actualCpa={actual} />
    </Shell>
  );
}
