export const MODE_HE: Record<string, string> = { organic: 'אורגני', paid: 'ממומן', owned: 'דיוור יזום' };
export const PLATFORM_HE: Record<string, string> = {
  meta: 'Meta (FB+IG)', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', google: 'Google',
  youtube: 'YouTube', linkedin: 'LinkedIn', x: 'X', site: 'אתר / SEO', ai_engines: 'מנועי AI / GEO',
  email: 'מייל', sms: 'SMS', whatsapp: 'WhatsApp',
};
export const PRIORITY_HE: Record<string, string> = { high: 'גבוהה', medium: 'בינונית', low: 'נמוכה' };
export const GROUP_HE: Record<string, string> = { niche: 'נישה', reference: 'רפרנס' };
export const STATUS_HE: Record<string, string> = {
  pending: 'ממתין', approved: 'אושר', rejected: 'נדחה', edited: 'נערך', executed: 'בוצע', failed: 'נכשל', expired: 'פג תוקף',
};
export const fmt = (n: number | string | null | undefined) =>
  n === null || n === undefined ? '–' : Number(n).toLocaleString('he-IL');
export const ils = (n: number) => `₪${Math.round(n).toLocaleString('he-IL')}`;
