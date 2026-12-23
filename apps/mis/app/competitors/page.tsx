import { q, dbConfigured } from '@nully/core/db';
import { Shell, Section, Empty, NotConnected } from '@nully/core/ui';
import { fmt } from '@nully/core/labels';
import { NAV } from '../nav';

export const dynamic = 'force-dynamic';

type Ad = { id: string; brand: string; format: string | null; days_active: number; hook: string | null; copy_text: string | null; offer: string | null; library_url: string | null };
type Offer = { brand: string; with_offer: string; total: string };

export default async function Page() {
  if (!dbConfigured()) return <Shell title="MIS" nav={NAV}><NotConnected /></Shell>;
  const [top, offers] = await Promise.all([
    q<Ad>`select * from (
            select a.id, b.name brand, a.format, a.days_active, a.hook, a.copy_text, a.offer, a.library_url,
                   row_number() over (partition by a.brand_id order by a.days_active desc nulls last) rn
            from mkt.competitor_ads a join mkt.competitors b on b.id = a.brand_id
            where b.grp = 'niche' and a.source = 'meta' and a.status = 'active' and a.days_active is not null) t
          where rn <= 2 order by days_active desc limit 15`,
    q<Offer>`select b.name brand,
               count(*) filter (where a.offer is not null and a.offer not in ('', 'חסר', 'אין', 'none'))::text with_offer,
               count(*)::text total
             from mkt.competitor_ads a join mkt.competitors b on b.id = a.brand_id
             where b.grp = 'niche' and a.source = 'meta' group by b.name order by 2 desc`,
  ]);
  return (
    <Shell title="MIS · מתחרים" nav={NAV}>
      <Section title="המודעות הוותיקות בנישה" note="Meta, מודעות פעילות, עד 2 למותג. ותק ריצה הוא הסימן הכי טוב לזה שמודעה עובדת, כי ספריית המודעות לא מראה מעורבות.">
        {!top?.length ? <Empty>אין נתונים.</Empty> : (
          <table>
            <thead><tr><th>מותג</th><th>ימים</th><th>פורמט</th><th>הוק / קופי</th><th>הצעה</th><th></th></tr></thead>
            <tbody>{top.map((a) => (
              <tr key={a.id}>
                <td>{a.brand}</td><td>{fmt(a.days_active)}</td><td>{a.format ?? '–'}</td>
                <td><div className="clip">{a.hook || a.copy_text || '–'}</div></td>
                <td><div className="clip">{a.offer || '–'}</div></td>
                <td>{a.library_url ? <a href={a.library_url} target="_blank" rel="noopener noreferrer">ספרייה</a> : null}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Section>
      <Section title="כמה מהמודעות כוללות הצעה" note="Meta בלבד, כל המודעות שנאספו.">
        {!offers?.length ? <Empty>אין נתונים.</Empty> : (
          <table>
            <thead><tr><th>מותג</th><th>עם הצעה</th><th>סה״כ</th></tr></thead>
            <tbody>{offers.map((o) => <tr key={o.brand}><td>{o.brand}</td><td>{fmt(o.with_offer)}</td><td>{fmt(o.total)}</td></tr>)}</tbody>
          </table>
        )}
      </Section>
    </Shell>
  );
}
