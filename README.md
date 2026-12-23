# nully-marketing

מערכת השיווק של נולי: מתזמר ו-14 סוכנים, מסד נתונים אחד ושני דשבורדים.

- `apps/mis` — דשבורד ניטור (תמונת מצב, מטריצת ערוצים, מתחרים, בריאות הסוכנים).
- `apps/dss` — דשבורד החלטות (תור אישורים, מחשבון תקציב ומנוי).
- `packages/core` — חיבור למסד, הגנת סיסמה, רכיבי RTL.
- `packages/db/migrations` — סכמת `mkt` ב-Supabase.
- `agents/` — הגדרת כל סוכן: תפקיד, קלט, פלט, תדירות, אוטונומיה ומודל.
- `brand/claims-policy.md` — הבסיס של סוכן הציות.
- `docs/connectors.md` — מה מחובר ומה חסר.
- המתווה המלא: https://claude.ai/artifact/X2a4Ypcco1MqqHrGX5mBtD

## הרצה ב-Vercel
שני פרויקטים מאותו רפו: Root Directory `apps/mis` ו-`apps/dss`.
משתני סביבה:
- `POSTGRES_URL` — מגיע מהאינטגרציה הרשמית של Supabase ל-Vercel.
- `DASHBOARD_PASSWORD` — סיסמה שאייל קובע. בלי סיסמה האתר נשאר נעול.

## עקרון שליטה
סוכנים כותבים רק למסד ול-`mkt.proposals`. פרסום, הוצאת כסף, שליחה ללקוחות ושינוי תקציב קורים רק אחרי אישור ב-DSS.
