import type { ReactNode } from 'react';

export function Shell({ title, nav, children }: { title: string; nav: { href: string; label: string }[]; children: ReactNode }) {
  return (
    <div className="shell">
      <header className="top">
        <div className="brand"><span className="dot" /> נולי · {title}</div>
        <nav>{nav.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}</nav>
      </header>
      <main>{children}</main>
      <footer>מקורות: מסד nully-marketing (Supabase). מספרים מוצגים רק כשיש להם מקור; אין נתונים ממוצאים.</footer>
    </div>
  );
}

export function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {note ? <p className="note">{note}</p> : null}
      {children}
    </section>
  );
}

export function Tiles({ items }: { items: { label: string; value: string; hint?: string }[] }) {
  return (
    <div className="tiles">
      {items.map((t) => (
        <div className="tile" key={t.label}>
          <div className="tile-label">{t.label}</div>
          <div className="tile-value"><bdi>{t.value}</bdi></div>
          {t.hint ? <div className="tile-hint">{t.hint}</div> : null}
        </div>
      ))}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

export function NotConnected() {
  return (
    <Empty>
      המסד עדיין לא מחובר לפרויקט ב-Vercel. מחברים את Supabase ל-Vercel (אינטגרציה רשמית), והנתונים יופיעו כאן.
    </Empty>
  );
}
