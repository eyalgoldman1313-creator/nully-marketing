import { q, dbConfigured } from '@nully/core/db';
import { Shell, Section, Empty, NotConnected } from '@nully/core/ui';
import { MODE_HE, PLATFORM_HE, STATUS_HE } from '@nully/core/labels';
import { decide } from './actions';
import { NAV } from './nav';

export const dynamic = 'force-dynamic';

type P = { id: number; agent: string; mode: string | null; platform: string | null; title: string; rationale: string | null; expected_impact: string | null; confidence: string | null; compliance_status: string; status: string; created_at: string };

export default async function Page() {
  if (!dbConfigured()) return <Shell title="DSS" nav={NAV}><NotConnected /></Shell>;
  const [pending, recent] = await Promise.all([
    q<P>`select p.id, a.name_he agent, c.mode, c.platform, p.title, p.rationale, p.expected_impact, p.confidence::text, p.compliance_status, p.status, p.created_at::text
         from mkt.proposals p join mkt.agents a on a.id = p.agent_id left join mkt.channels c on c.id = p.channel_id
         where p.status = 'pending'
         order by coalesce(p.confidence, 0) desc, p.created_at`,
    q<P>`select p.id, a.name_he agent, c.mode, c.platform, p.title, null rationale, null expected_impact, null confidence, p.compliance_status, p.status, p.decided_at::text created_at
         from mkt.proposals p join mkt.agents a on a.id = p.agent_id left join mkt.channels c on c.id = p.channel_id
         where p.status <> 'pending' order by p.decided_at desc nulls last limit 20`,
  ]);
  return (
    <Shell title="DSS · תמיכה בהחלטות" nav={NAV}>
      <Section title="ממתין לאישור שלך" note="סוכנים לא מפרסמים, לא מוציאים כסף ולא שולחים לבד. כל פעולה מגיעה לכאן, ורק מה שאישרת עובר לביצוע.">
        {!pending?.length ? <Empty>אין הצעות ממתינות.</Empty> : pending.map((p) => (
          <div key={p.id} className="card" style={{ marginBottom: 12 }}>
            <h2>{p.title}</h2>
            <p className="note">
              {p.agent}{p.mode ? ` · ${MODE_HE[p.mode]} · ${PLATFORM_HE[p.platform ?? ''] ?? ''}` : ''}
              {p.confidence ? ` · ביטחון ${Math.round(Number(p.confidence) * 100)}%` : ''}
              {' · '}ציות: {p.compliance_status === 'passed' ? 'עבר' : p.compliance_status === 'blocked' ? 'נחסם' : 'לא נבדק'}
            </p>
            {p.rationale ? <p>{p.rationale}</p> : null}
            {p.expected_impact ? <p><strong>השפעה צפויה:</strong> {p.expected_impact}</p> : null}
            <form action={decide} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <input type="hidden" name="id" value={p.id} />
              <div style={{ flex: '1 1 240px' }}><label htmlFor={`n${p.id}`}>הערה (לא חובה)</label><input id={`n${p.id}`} type="text" name="note" /></div>
              <button className="primary" name="decision" value="approved" disabled={p.compliance_status === 'blocked'}>אשר</button>
              <button className="danger" name="decision" value="rejected">דחה</button>
            </form>
          </div>
        ))}
      </Section>
      <Section title="החלטות אחרונות">
        {!recent?.length ? <Empty>עדיין אין החלטות.</Empty> : (
          <table>
            <thead><tr><th>הצעה</th><th>סוכן</th><th>מצב</th><th>מתי</th></tr></thead>
            <tbody>{recent.map((p) => <tr key={p.id}><td>{p.title}</td><td>{p.agent}</td><td>{STATUS_HE[p.status]}</td><td><bdi>{p.created_at?.slice(0, 16) ?? '–'}</bdi></td></tr>)}</tbody>
          </table>
        )}
      </Section>
    </Shell>
  );
}
