'use client';
import { useState } from 'react';

const PLATFORMS = [
  { id: 'meta', label: 'Meta' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'google', label: 'Google חיפוש' },
  { id: 'youtube', label: 'YouTube' },
];
// Subscription prices per household size (from the store: 220 / 400 / 540 per 4 weeks).
const PLANS = [{ id: 1, label: 'אדם אחד', price: 220 }, { id: 2, label: 'שני אנשים', price: 400 }, { id: 3, label: '3 ומעלה', price: 540 }];
const ils = (n: number) => (Number.isFinite(n) ? `₪${Math.round(n).toLocaleString('he-IL')}` : '–');

export function WhatIf({ actualCpa }: { actualCpa: Record<string, number> }) {
  const [budget, setBudget] = useState<Record<string, string>>({});
  const [cpa, setCpa] = useState<Record<string, string>>(
    Object.fromEntries(Object.entries(actualCpa).map(([k, v]) => [k, String(Math.round(v))])),
  );
  const [mix, setMix] = useState<Record<number, string>>({ 1: '60', 2: '30', 3: '10' });
  const [churn, setChurn] = useState('');
  const [margin, setMargin] = useState('');

  const num = (s: string | undefined) => (s && s.trim() !== '' ? Number(s) : NaN);
  const perPlatform = PLATFORMS.map((p) => {
    const b = num(budget[p.id]);
    const c = num(cpa[p.id]);
    return { ...p, b, c, subs: b > 0 && c > 0 ? b / c : NaN };
  });
  const totalBudget = perPlatform.reduce((s, p) => s + (p.b > 0 ? p.b : 0), 0);
  const totalSubs = perPlatform.reduce((s, p) => s + (Number.isFinite(p.subs) ? p.subs : 0), 0);
  const mixSum = PLANS.reduce((s, p) => s + (num(mix[p.id]) || 0), 0);
  const arpu = mixSum > 0 ? PLANS.reduce((s, p) => s + p.price * ((num(mix[p.id]) || 0) / mixSum), 0) : NaN;
  const churnRate = num(churn) / 100;
  const marginRate = num(margin) / 100;
  const ltv = churnRate > 0 && marginRate > 0 ? (arpu * marginRate) / churnRate : NaN;
  const cac = totalSubs > 0 ? totalBudget / totalSubs : NaN;
  const ratio = ltv / cac;

  return (
    <>
      <section className="card">
        <h2>חלוקת תקציב חודשית</h2>
        <p className="note">
          עלות למנוי חדש (CAC) ממולאת מהנתונים של 30 הימים האחרונים כשיש כאלה. עד אז אלה הנחות שלך, והתוצאה טובה רק כמו ההנחות.
        </p>
        <table>
          <thead><tr><th>פלטפורמה</th><th>תקציב לחודש (₪)</th><th>עלות למנוי חדש (₪)</th><th>מנויים צפויים</th></tr></thead>
          <tbody>
            {perPlatform.map((p) => (
              <tr key={p.id}>
                <td>{p.label}{actualCpa[p.id] ? <span className="pill" style={{ marginInlineStart: 8 }}>מנתונים</span> : null}</td>
                <td><input type="number" min={0} value={budget[p.id] ?? ''} onChange={(e) => setBudget({ ...budget, [p.id]: e.target.value })} aria-label={`תקציב ${p.label}`} /></td>
                <td><input type="number" min={0} value={cpa[p.id] ?? ''} onChange={(e) => setCpa({ ...cpa, [p.id]: e.target.value })} aria-label={`עלות למנוי ${p.label}`} /></td>
                <td>{Number.isFinite(p.subs) ? Math.round(p.subs).toLocaleString('he-IL') : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>כלכלת המנוי</h2>
        <div className="form-grid">
          {PLANS.map((p) => (
            <div key={p.id}>
              <label htmlFor={`mix${p.id}`}>{p.label} (₪{p.price}) · % מהמנויים</label>
              <input id={`mix${p.id}`} type="number" min={0} max={100} value={mix[p.id]} onChange={(e) => setMix({ ...mix, [p.id]: e.target.value })} />
            </div>
          ))}
          <div><label htmlFor="churn">נטישה חודשית (%)</label><input id="churn" type="number" min={0} max={100} value={churn} onChange={(e) => setChurn(e.target.value)} /></div>
          <div><label htmlFor="margin">רווח גולמי (%)</label><input id="margin" type="number" min={0} max={100} value={margin} onChange={(e) => setMargin(e.target.value)} /></div>
        </div>
      </section>

      <section className="card">
        <h2>התוצאה</h2>
        <div className="tiles">
          <div className="tile"><div className="tile-label">תקציב כולל</div><div className="tile-value"><bdi>{ils(totalBudget)}</bdi></div></div>
          <div className="tile"><div className="tile-label">מנויים חדשים בחודש</div><div className="tile-value">{totalSubs ? Math.round(totalSubs).toLocaleString('he-IL') : '–'}</div></div>
          <div className="tile"><div className="tile-label">CAC משוקלל</div><div className="tile-value"><bdi>{ils(cac)}</bdi></div></div>
          <div className="tile"><div className="tile-label">הכנסה ממוצעת למנוי (4 שבועות)</div><div className="tile-value"><bdi>{ils(arpu)}</bdi></div></div>
          <div className="tile"><div className="tile-label">LTV (רווח גולמי)</div><div className="tile-value"><bdi>{ils(ltv)}</bdi></div></div>
          <div className="tile"><div className="tile-label">LTV:CAC</div><div className="tile-value"><bdi>{Number.isFinite(ratio) ? ratio.toFixed(1) : '–'}</bdi></div><div className="tile-hint">מעל 3 נחשב בריא</div></div>
        </div>
      </section>
    </>
  );
}
