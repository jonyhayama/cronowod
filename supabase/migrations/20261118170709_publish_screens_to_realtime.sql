alter publication supabase_realtime add table public.screens;

-- Realtime can filter DELETE events, such as a TV's own unpairing, only on tables with replica identity full
alter table public.screens replica identity full;
