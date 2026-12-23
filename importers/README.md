# ייבוא מ-social-intel-dashboard

המערכת הקיימת נשארת חיה כמו שהיא. המסד החדש קורא ממנה.

| מקור | יעד | מצב |
| --- | --- | --- |
| `data/data.json` → `brands` | `mkt.competitors` | יובא 23.12.2026: 15 מותגים (9 נישה, 6 רפרנס) |
| `data/meta-page-ids.json` | `mkt.competitors.meta_page_ids` | יובא: 14 מותגים עם Page ID; ל-Softella אין דף (חיפוש לפי מילות מפתח) |
| `data/creatives.json` | `mkt.competitor_ads` | יובא: 10,570 פריטים (Meta 9,158, Google 878, אורגני 356, TikTok 178) |
| `data/events.json` | `mkt.events_calendar` | יובא: 34 אירועים |
| תיבת AgentMail `email-reciever2026@agentmail.to` | `mkt.competitor_emails` | סוכן a01 ממלא מכאן והלאה |

הייבוא רץ בתוך Postgres עם הרחבת `http`, מכתובת raw של GitHub מקובעת ל-commit, כך ששום נתון לא עובר דרך מחשב אחר.
