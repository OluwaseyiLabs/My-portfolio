-- Preview "showreel" shown on the project card: a short looping slide animation built from
-- the project's own images. Shape: {"enabled": true, "urls": ["https://…", …]}
-- Run once in the Supabase SQL editor, BEFORE using "Remix" in Studio.

alter table public.portfolio_projects
  add column if not exists showreel jsonb;
