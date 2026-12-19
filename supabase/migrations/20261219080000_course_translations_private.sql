-- Course translations hold translated exam questions. The app reads and writes them
-- only on the server with the service role, so browsers need no access.
-- Non-destructive: no rows are changed. Undo:
--   grant select on public.course_translations to anon, authenticated;
revoke all on public.course_translations from anon, authenticated;
drop policy if exists "Translations are public to read" on public.course_translations;
-- Undo also needs:
--   create policy "Translations are public to read" on public.course_translations for select to anon, authenticated using (true);
