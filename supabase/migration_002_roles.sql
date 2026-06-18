-- ============================================================
-- MIGRACJA 002 — Role (admin/czlonek) + uprawnienia
-- Uruchom w Supabase: SQL Editor -> New query -> wklej -> Run
-- Bezpieczne na istniejacej bazie — nie usuwa danych.
-- ============================================================

-- 1. Kolumna roli w profiles
alter table profiles add column if not exists role text not null default 'czlonek'
  check (role in ('admin', 'czlonek'));

-- 2. Ustaw siebie jako pierwszego admina.
-- ZAMIEN 'twoj@email.pl' na e-mail konta, ktorym sie logujesz jako administrator.
update profiles set role = 'admin'
where id = (select id from auth.users where email = 'twoj@email.pl');

-- ============================================================
-- 3. Aktualizacja RLS — wymuszenie uprawnien na poziomie bazy
-- (nie tylko w interfejsie — to wazne, zeby ktos nie mogl "obejsc" UI)
-- ============================================================

-- --- KATEGORIE: dodawac moze kazdy (rowniez AI w imieniu usera),
--     ale edytowac/usuwac tylko admin
drop policy if exists "rodzina dodaje kategorie" on categories;
create policy "rodzina dodaje kategorie" on categories
  for insert with check (auth.role() = 'authenticated');

create policy "admin edytuje kategorie" on categories
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "admin usuwa kategorie" on categories
  for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- --- BUDZETY: tylko admin zarzadza (insert/update/delete), wszyscy widza
drop policy if exists "rodzina zarzadza budzetami" on budgets;

create policy "admin dodaje budzety" on budgets
  for insert with check (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "admin edytuje budzety" on budgets
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "admin usuwa budzety" on budgets
  for delete using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- --- TRANSAKCJE: kazdy edytuje/usuwa SWOJE, admin edytuje/usuwa WSZYSTKIE
drop policy if exists "rodzina edytuje transakcje" on transactions;
drop policy if exists "rodzina usuwa transakcje" on transactions;

create policy "wlasciciel lub admin edytuje transakcje" on transactions
  for update using (
    user_id = auth.uid()
    or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

create policy "wlasciciel lub admin usuwa transakcje" on transactions
  for delete using (
    user_id = auth.uid()
    or exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- --- PROFILES: kazdy widzi wszystkich, admin moze zmieniac role innych
create policy "admin edytuje profile" on profiles
  for update using (
    exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'admin')
  );
