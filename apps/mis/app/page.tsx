import { q, dbConfigured } from '@nully/core/db';
import { Shell, Section, Tiles, Empty, NotConnected } from '@nully/core/ui';
import { MODE_HE, PLATFORM_HE, PRIORITY_HE, GROUP_HE, fmt, ils } from '@nully/core/labels';
import { NAV } from './nav';

export const dynamic = 'force-dynamic';

type Kpi = { metric: string; v: string };
type Channel = { id: number; mode: string; platform: string; owner_agent: string; priority: string; active: boolean; rows: string };
type Brand = { id: string; name: string; grp: string; total: string; active: string; new30: string; longest: number | null };
type Ev = { name: string; start_date: string; end_date: string | null; relevance: string; note: string | null };

export default async function Page() {
  if (!dbConfigured()) return <Shell title="MIS" nav={NAV}><NotConnected /></Shell>;

  const [kpis, channels, brands, events] = await Promise.all([
    q<Kpi>`select metric, sum(value)::text v from mkt.metrics_daily where day >= current_date - 30 group by metric`,
    q<Channel>`select c.*, (select count(*) from mkt.metrics_daily m where m.channel_id = c.id)::text rows
               from mkt.channels c order by c.active desc, c.priority, c.mode, c.platform`,
    q<Brand>`select b.id, b.name, b.grp, count(a.*)::text total,
               count(*) filter (where a.status = 'active')::text active,
               count(*) filter (where coalesce(a.start_date, a.post_date) >= current_date - 30)::text new30,
               max(a.days_active) longest
             from mkt.competitors b left join mkt.competitor_ads a on a.brand_id = b.id
             group by b.id order by b.grp, count(a.*) desc`,
    q<Ev>`select name, start_date::text, end_date::text, relevance, note from mkt.events_calendar
          where coalesce(end_date, start_date) >= current_date and start_date <= current_date + 120 order by start_date`,
  ]);

  const k = Object.fromEntries((kpis ?? []).map((r) => [r.metric, Number(r.v)]));
  const has = (m: string) => k[m] !== undefined;
  const cac = has('spend_ils') && k.subs_new ? k.spend_ils / k.subs_new : null;

  return (
    <Shell title="MIS · ניטור תפעולי" nav={NAV}>
      <Section title="30 הימים האחרונים" note="המספרים מתמלאים כשסוכן האנליסט מושך נתונים מ-Shopify ומהפלטפורמות.">
        <Tiles items={[
          { label: 'מנויים חדשים', value: has('subs_new') ? fmt(k.subs_new) : '–', hint: 'Shopify + אפליקציית מנויים' },
          { label: 'הכנסות', value: has('revenue_ils') ? ils(k.revenue_ils) : '–', hint: 'Shopify' },
          { label: 'הוצאת פרסום', value: has('spend_ils') ? ils(k.spend_ils) : '–', hint: 'Meta, TikTok, Google' },
          { label: 'CAC למנוי', value: cac ? ils(cac) : '–', hint: 'הוצאה / מנויים חדשים' },
        ]} />
      </Section>

      <Section title="מטריצת ערוצים" note="כל ערוץ = תא אחד של סוג תוכן × פלטפורמה, עם הסוכן שאחראי עליו.">
        {!channels ? <Empty>לא נטען.</Empty> : (
          <table>
            <thead><tr><th>סוג</th><th>פלטפורמה</th><th>סוכן אחראי</th><th>עדיפות</th><th>שורות נתונים</th><th>מצב</th></tr></thead>
            <tbody>{channels.map((c) => (
              <tr key={c.id}>
                <td>{MODE_HE[c.mode]}</td><td>{PLATFORM_HE[c.platform]}</td><td><bdi>{c.owner_agent}</bdi></td>
                <td>{PRIORITY_HE[c.priority]}</td><td>{fmt(c.rows)}</td>
                <td>{c.active ? (Number(c.rows) ? <span className="pill">פעיל</span> : <span className="pill warn">ממתין לחיבור</span>) : <span className="pill off">כבוי</span>}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Section>

      <div className="grid2">
        <Section title="מתחרים" note="מתוך מערכת סקירת המודעות הקיימת. «חדשות» = התחילו לרוץ או פורסמו ב-30 הימים האחרונים.">
          {!brands ? <Empty>לא נטען.</Empty> : (
            <table>
              <thead><tr><th>מותג</th><th>קבוצה</th><th>פריטים</th><th>פעילות</th><th>חדשות</th><th>הכי ותיקה (ימים)</th></tr></thead>
              <tbody>{brands.map((b) => (
                <tr key={b.id}><td>{b.name}</td><td>{GROUP_HE[b.grp]}</td><td>{fmt(b.total)}</td><td>{fmt(b.active)}</td><td>{fmt(b.new30)}</td><td>{fmt(b.longest)}</td></tr>
              ))}</tbody>
            </table>
          )}
        </Section>

        <Section title="אירועי מסחר ב-120 הימים הקרובים">
          {!events?.length ? <Empty>אין אירועים בחלון.</Empty> : (
            <table>
              <thead><tr><th>אירוע</th><th>תאריך</th><th>רלוונטיות</th></tr></thead>
              <tbody>{events.map((e) => (
                <tr key={e.name + e.start_date}><td>{e.name}</td><td><bdi>{e.start_date}{e.end_date ? ` – ${e.end_date}` : ''}</bdi></td><td>{PRIORITY_HE[e.relevance] ?? e.relevance}</td></tr>
              ))}</tbody>
            </table>
          )}
        </Section>
      </div>
    </Shell>
  );
}
