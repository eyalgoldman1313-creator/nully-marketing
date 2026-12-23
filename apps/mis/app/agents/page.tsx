import { q, dbConfigured } from '@nully/core/db';
import { Shell, Section, Empty, NotConnected } from '@nully/core/ui';
import { NAV } from '../nav';

export const dynamic = 'force-dynamic';

type Agent = { id: string; name_he: string; model: string; schedule: string; autonomy: string; active: boolean; last_run: string | null; last_status: string | null; cost30: string | null };

export default async function Page() {
  if (!dbConfigured()) return <Shell title="MIS" nav={NAV}><NotConnected /></Shell>;
  const agents = await q<Agent>`
    select a.*, r.started_at::text last_run, r.status last_status,
      (select sum(cost_usd)::text from mkt.agent_runs x where x.agent_id = a.id and x.started_at >= now() - interval '30 days') cost30
    from mkt.agents a
    left join lateral (select started_at, status from mkt.agent_runs where agent_id = a.id order by started_at desc limit 1) r on true
    order by a.id`;
  return (
    <Shell title="MIS · בריאות הסוכנים" nav={NAV}>
      <Section title="סוכנים" note="סוכן כבוי עדיין לא מתוזמן. עלות ב-30 יום, בדולרים, לפי מה שהסוכן רשם.">
        {!agents ? <Empty>לא נטען.</Empty> : (
          <table>
            <thead><tr><th>סוכן</th><th>מודל</th><th>תדירות</th><th>אוטונומיה</th><th>ריצה אחרונה</th><th>עלות 30 יום</th><th>מצב</th></tr></thead>
            <tbody>{agents.map((a) => (
              <tr key={a.id}>
                <td>{a.name_he}<br /><small><bdi>{a.id}</bdi></small></td><td><bdi>{a.model}</bdi></td><td><bdi>{a.schedule}</bdi></td><td><bdi>{a.autonomy}</bdi></td>
                <td><bdi>{a.last_run ? a.last_run.slice(0, 16) : '–'}</bdi>{a.last_status ? ` · ${a.last_status}` : ''}</td>
                <td>{a.cost30 ? `$${Number(a.cost30).toFixed(2)}` : '–'}</td>
                <td>{a.active ? <span className="pill">פעיל</span> : <span className="pill off">כבוי</span>}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Section>
    </Shell>
  );
}
