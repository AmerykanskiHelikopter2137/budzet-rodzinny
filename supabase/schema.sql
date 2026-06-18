-- ============================================================
-- Budzet rodzinny — schemat bazy danych Supabase
-- Uruchom caly ten plik w Supabase: SQL Editor -> New query -> wklej -> Run
-- ============================================================

-- ----------------------------------------------------------
-- 1. Profile rodzinne (kto ma dostep do aplikacji)
-- Supabase Auth tworzy uzytkownikow automatycznie (auth.users).
-- Ta tabela rozszerza ich o nazwe wyswietlana w aplikacji.
-- ----------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------
-- 2. Kategorie — DYNAMICZNE, nie enum.
-- Dzieki temu AI albo uzytkownik moze dodac nowa kategorie
-- bez zmiany kodu czy migracji bazy.
-- ----------------------------------------------------------
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  kind text not null default 'wydatek' check (kind in ('wydatek', 'przychod', 'oba')),
  icon text default 'ti-tag',
  created_by_ai boolean not null default false,
  created_at timestamptz not null default now()
);

-- Startowy zestaw kategorii — mozesz dodawac wlasne w kazdej chwili
insert into categories (name, kind, icon) values
  ('Jedzenie', 'wydatek', 'ti-shopping-cart'),
  ('Mieszkanie', 'wydatek', 'ti-home'),
  ('Transport', 'wydatek', 'ti-car'),
  ('Rozrywka', 'wydatek', 'ti-movie'),
  ('Zdrowie', 'wydatek', 'ti-heart'),
  ('Dzieci', 'wydatek', 'ti-baby-carriage'),
  ('Edukacja', 'wydatek', 'ti-book'),
  ('Ubrania', 'wydatek', 'ti-shirt'),
  ('Inne', 'oba', 'ti-dots'),
  ('Wynagrodzenie', 'przychod', 'ti-cash');

-- ----------------------------------------------------------
-- 3. Budzety miesieczne per kategoria
-- effective_from pozwala zmieniac budzet w czasie bez utraty historii
-- ----------------------------------------------------------
create table budgets (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete cascade,
  monthly_limit numeric(12,2) not null,
  effective_from date not null default date_trunc('month', now())::date,
  created_at timestamptz not null default now()
);

create index idx_budgets_category on budgets(category_id, effective_from desc);

-- ----------------------------------------------------------
-- 4. Transakcje — glowna tabela
-- metadata jsonb = miejsce na przyszle funkcje (tagi, konto, cykl)
-- bez zmiany struktury tabeli
-- ----------------------------------------------------------
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  type text not null check (type in ('wydatek', 'przychod')),
  amount numeric(12,2) not null check (amount > 0),
  occurred_on date not null,
  merchant text,
  description text,
  source text not null default 'manual' check (source in ('manual', 'photo', 'text', 'recurring')),
  receipt_image_path text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_transactions_date on transactions(occurred_on desc);
create index idx_transactions_category on transactions(category_id);
create index idx_transactions_user on transactions(user_id);

-- ----------------------------------------------------------
-- 5. Storage bucket na zdjecia paragonow
-- ----------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

-- ============================================================
-- ROW LEVEL SECURITY — tylko zalogowani domownicy widza dane
-- (aplikacja jest "zamknieta": trzeba konta utworzonego przez Ciebie
-- w Supabase Auth, nie ma publicznej rejestracji)
-- ============================================================

alter table profiles enable row level security;
alter table categories enable row level security;
alter table budgets enable row level security;
alter table transactions enable row level security;

-- Kazdy zalogowany domownik widzi wszystkie profile/kategorie/budzety/transakcje
-- (to wspolny budzet rodzinny, nie prywatne dane per osoba)
create policy "rodzina widzi profile" on profiles
  for select using (auth.role() = 'authenticated');

create policy "rodzina widzi kategorie" on categories
  for select using (auth.role() = 'authenticated');
create policy "rodzina dodaje kategorie" on categories
  for insert with check (auth.role() = 'authenticated');

create policy "rodzina widzi budzety" on budgets
  for select using (auth.role() = 'authenticated');
create policy "rodzina zarzadza budzetami" on budgets
  for all using (auth.role() = 'authenticated');

create policy "rodzina widzi transakcje" on transactions
  for select using (auth.role() = 'authenticated');
create policy "rodzina dodaje transakcje" on transactions
  for insert with check (auth.role() = 'authenticated');
create policy "rodzina edytuje transakcje" on transactions
  for update using (auth.role() = 'authenticated');
create policy "rodzina usuwa transakcje" on transactions
  for delete using (auth.role() = 'authenticated');

-- Storage policy dla zdjec paragonow
create policy "rodzina wgrywa paragony" on storage.objects
  for insert with check (bucket_id = 'receipts' and auth.role() = 'authenticated');
create policy "rodzina widzi paragony" on storage.objects
  for select using (bucket_id = 'receipts' and auth.role() = 'authenticated');

-- ============================================================
-- Funkcja: automatyczne tworzenie profilu przy rejestracji uzytkownika
-- ============================================================
create function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
