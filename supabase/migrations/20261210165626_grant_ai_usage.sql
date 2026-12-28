-- Only the server (service_role, via the secret key) may read or change the AI fair-use tables.
revoke all on public.ai_usage from anon, authenticated;
revoke all on public.ai_kit_cache from anon, authenticated;
grant select, insert, update, delete on public.ai_usage to service_role;
grant select, insert, update, delete on public.ai_kit_cache to service_role;
