import { NextResponse, type NextRequest } from 'next/server';

// Basic auth for both dashboards. DASHBOARD_PASSWORD is set by Eyal in Vercel.
// No password configured = the site stays locked.
export function basicAuth(request: NextRequest) {
  const expected = process.env.DASHBOARD_PASSWORD;
  if (!expected) {
    return new NextResponse('הדשבורד נעול: לא הוגדרה סיסמה (DASHBOARD_PASSWORD) ב-Vercel.', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex, nofollow' },
    });
  }
  const header = request.headers.get('authorization') ?? '';
  const [scheme, encoded] = header.split(' ');
  if (scheme === 'Basic' && encoded) {
    const decoded = atob(encoded);
    const pass = decoded.slice(decoded.indexOf(':') + 1);
    if (timingSafeEqual(pass, expected)) {
      const res = NextResponse.next();
      res.headers.set('x-robots-tag', 'noindex, nofollow');
      return res;
    }
  }
  return new NextResponse('נדרשת התחברות', {
    status: 401,
    headers: { 'www-authenticate': 'Basic realm="Nully", charset="UTF-8"', 'content-type': 'text/plain; charset=utf-8' },
  });
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
