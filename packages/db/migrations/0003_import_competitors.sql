-- One-time import from social-intel-dashboard (public repo), pinned to commit c50056a.
-- Runs inside Postgres with the `http` extension, so no data passes through a client.
-- Re-run with a newer commit to refresh; inserts skip existing ids.
create extension if not exists http with schema extensions;
-- competitors  <- data/data.json (brands) + data/meta-page-ids.json (Facebook page ids)
-- competitor_ads <- data/creatives.json (items)
-- events_calendar <- data/events.json
-- Full statements: see importers/README.md
