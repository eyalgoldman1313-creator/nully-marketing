-- Channel matrix (mode x platform) and the 15 agents. Applied 2026-12-23.
insert into mkt.channels (mode, platform, owner_agent, priority, active) values
('paid','meta','a06-paid-meta','high',true), ('organic','instagram','a09-organic','high',true),
('organic','facebook','a09-organic','medium',true), ('paid','tiktok','a07-paid-tiktok','high',true),
('organic','tiktok','a09-organic','high',true), ('paid','google','a08-paid-google','high',true),
('paid','youtube','a08-paid-google','medium',true), ('organic','youtube','a09-organic','medium',true),
('organic','linkedin','a09-organic','low',true), ('organic','x','a09-organic','low',false),
('paid','linkedin','a08-paid-google','low',false), ('paid','x','a08-paid-google','low',false),
('organic','site','a10-seo','high',true), ('organic','ai_engines','a11-geo','medium',true),
('owned','email','a12-lifecycle','high',true), ('owned','sms','a12-lifecycle','medium',true),
('owned','whatsapp','a12-lifecycle','medium',true)
on conflict do nothing;
-- Agents: see agents/*.md for the full definitions.
