begin;
\ir fixtures.psql

select plan(2);

select results_eq(
  $$select schemaname::text collate "default", tablename::text collate "default"
    from pg_publication_tables
    where pubname = 'supabase_realtime'$$,
  $$values ('public', 'screens')$$,
  'Realtime publishes changes to screens and to no other table'
);

select is(
  (select relreplident from pg_class where oid = 'public.screens'::regclass),
  'f'::"char",
  'screen changes carry full rows, so a device can filter deletes on its own device_user_id'
);

select * from finish();
rollback;
