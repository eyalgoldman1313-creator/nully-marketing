import type { Metadata } from 'next';
import { Assistant } from 'next/font/google';
import '@nully/core/styles.css';

const body = Assistant({ subsets: ['hebrew', 'latin'], variable: '--font-body', display: 'swap' });
export const metadata: Metadata = { title: 'נולי · MIS', robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={body.variable}>
      <body>{children}</body>
    </html>
  );
}
