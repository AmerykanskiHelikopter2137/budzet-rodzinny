# Budżet rodzinny — instrukcja wdrożenia

Ta aplikacja składa się z trzech darmowych usług, które trzeba połączyć:
- **Supabase** — baza danych + logowanie (konta dla rodziny)
- **Google AI Studio (Gemini)** — odczyt paragonów/opisów przez AI
- **Vercel** — hosting aplikacji (link, pod którym wszyscy będą wchodzić)

Zajmie to około 30-45 minut, nie wymaga wcześniejszego doświadczenia w programowaniu — tylko klikanie po kolei.

---

## Krok 1: Supabase (baza danych)

1. Wejdź na [supabase.com](https://supabase.com) → "Start your project" → zaloguj się przez GitHub albo e-mail.
2. Kliknij "New project". Nazwa: `budzet-rodzinny`. Wybierz region najbliższy Polsce (np. Frankfurt). Ustaw hasło bazy danych — **zapisz je gdzieś bezpiecznie**.
3. Czekaj ~2 minuty, aż projekt się utworzy.
4. W lewym menu kliknij **SQL Editor** → **New query**.
5. Otwórz plik `supabase/schema.sql` (jest w tym pakiecie), skopiuj całą zawartość, wklej do edytora SQL w Supabase, kliknij **Run**.
   - Powinno się pojawić "Success. No rows returned" — to dobrze, to znaczy że tabele zostały utworzone.
6. W lewym menu kliknij **Project Settings** (ikona zębatki) → **API**.
   - Skopiuj **Project URL** — to będzie `NEXT_PUBLIC_SUPABASE_URL`
   - Skopiuj **anon public** key — to będzie `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Tworzenie kont dla rodziny (2-3 osoby)

1. W lewym menu: **Authentication** → **Users** → **Add user** → **Create new user**.
2. Wpisz e-mail i hasło dla każdej osoby (np. Ty, partner/ka). Możesz odznaczyć "Auto Confirm User" na "tak", żeby nie trzeba było potwierdzać e-maila.
3. Powtórz dla każdego domownika (2-3 osoby).

To wszystko po stronie Supabase na razie — wrócimy tu jeszcze raz po wdrożeniu na Vercel.

---

## Krok 1b: Migracja — role (admin / członek)

Jeśli aktualizujesz istniejącą aplikację (nie zakładasz jej od zera), uruchom też drugą migrację:

1. **SQL Editor** → **New query** w Supabase.
2. Otwórz plik `supabase/migration_002_roles.sql`.
3. **Ważne:** w linii z `update profiles set role = 'admin' where id = (select id from auth.users where email = 'twoj@email.pl')` zamień `'twoj@email.pl'` na e-mail konta, które ma być administratorem (np. Twój).
4. Skopiuj całość, wklej do edytora SQL, kliknij **Run**.

Od teraz:
- **Administrator** może: zarządzać kategoriami, budżetami, edytować/usuwać czyjekolwiek transakcje.
- **Członek rodziny** może: dodawać transakcje, edytować/usuwać tylko swoje, przeglądać wszystko.

Żeby zmienić czyjąś rolę później, wejdź w Supabase → **Table Editor** → tabela `profiles` → kolumna `role` → zmień wartość na `admin` albo `czlonek`.

---

## Krok 2: Google AI Studio (klucz do Gemini)

1. Wejdź na [aistudio.google.com](https://aistudio.google.com) i zaloguj się kontem Google.
2. Kliknij **Get API key** (lewy panel) → **Create API key**.
3. Skopiuj wygenerowany klucz — to będzie `GEMINI_API_KEY`.

Uwaga: darmowy tier Gemini ma dzienny limit zapytań (więcej niż wystarczająco dla rodziny), ale dane wysyłane w darmowym tierze mogą być używane przez Google do poprawy modeli. Dla domowego budżetu to zwykle nieproblematyczne, ale warto to wiedzieć.

---

## Krok 3: Wdrożenie na Vercel

1. Wejdź na [vercel.com](https://vercel.com) → zaloguj się (najlepiej przez GitHub — jeśli nie masz konta GitHub, załóż na [github.com](https://github.com), to też darmowe i 2 minuty).
2. Spakuj cały folder z kodem (ten, który dostałeś) i wgraj go do nowego repozytorium na GitHub:
   - Na github.com: **New repository** → nazwa `budzet-rodzinny` → **Create repository**
   - Na swoim komputerze, w folderze z kodem, w terminalu:
     ```
     git init
     git add .
     git commit -m "Pierwsza wersja"
     git remote add origin <link-do-twojego-repo>
     git push -u origin main
     ```
   (Jeśli nie czujesz się na siłach z terminalem, daj mi znać — przygotuję alternatywną metodę wgrania przez interfejs GitHub.)
3. W Vercel: **Add New** → **Project** → wybierz repozytorium `budzet-rodzinny` → **Import**.
4. W sekcji **Environment Variables** dodaj trzy zmienne (wartości z kroków 1 i 2):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY`
5. Kliknij **Deploy**. Po ~2 minutach dostaniesz link typu `budzet-rodzinny.vercel.app`.

**Nie musisz nigdzie sam wpisywać `npm install`.** Vercel widzi plik `package.json` w projekcie i automatycznie instaluje wszystkie potrzebne biblioteki (Next.js, Supabase, Gemini, Chart.js itd.) jako część procesu "Deploy" z punktu 5. To dzieje się samo, w tle, na serwerach Vercel — Ty nic nie instalujesz na swoim komputerze.

*(Jedyny moment, kiedy `npm install` miałby znaczenie, to gdyby chciał uruchomić aplikację lokalnie na swoim komputerze przed wdrożeniem, żeby ją przetestować — ale to opcjonalne i nie jest wymagane do wdrożenia na Vercel.)*

---

## Krok 4: Pierwsze uruchomienie

1. Wejdź pod swój link z Vercel.
2. Zaloguj się jednym z kont utworzonych w kroku 1.
3. Otwórz zakładkę **Budżety** (albo wejdź w Supabase → Table Editor → `budgets`) i ustaw miesięczne limity dla kategorii, które Cię interesują.
4. Wyślij link domownikom + ich dane logowania.

---

## Co nowego w tej wersji

- **Pasek boczny z zakładkami**: Dashboard, Transakcje, Paragony i faktury, Budżety, Ustawienia. Na telefonie chowa się pod przyciskiem-hamburgerem.
- **Role**: administrator i członek rodziny (patrz Krok 1b powyżej).
- **Zakładka Transakcje**: pełna tabela z sortowaniem (data/kwota/kategoria), filtrowaniem (miesiąc/kategoria/typ), edycją i usuwaniem.
- **Zakładka Paragony i faktury**: wszystkie wgrane zdjęcia w jednym miejscu, z podglądem.
- **Zakładka Budżety**: pełne zarządzanie limitami (tylko administrator edytuje, wszyscy widzą).
- **Ustawienia**: Profil (zmiana nazwy), Kategorie (administrator: dodaj/edytuj/usuń), Rodzina (podgląd kto ma dostęp), Powiadomienia (na razie zaślepka na przyszłość).

## Jak rozbudowywać aplikację później

Ten projekt jest zaprojektowany tak, żeby dało się go łatwo rozszerzać:

- **Nowe kategorie** — tworzą się automatycznie, kiedy AI rozpozna coś nowego, albo administrator dodaje ręcznie w zakładce Ustawienia → Kategorie.
- **Tagi, konta bankowe, transakcje cykliczne** — w tabeli `transactions` jest kolumna `metadata` (typu JSON), gotowa na takie dodatki bez zmiany struktury bazy.
- **Nowe zakładki** — każda to osobny folder w `app/dashboard/`, dodanie kolejnej (np. `app/dashboard/raporty/`) nie wymaga ruszania istniejących; trzeba też dodać wpis w `components/Sidebar.js`.

Jeśli zechcesz dodać nową funkcję, wróć do tej rozmowy (albo zacznij nową, podając mi kontekst) i powiedz czego potrzebujesz — mogę dopisać kod do tego już istniejącego fundamentu.

---

## Rozwiązywanie problemów

- **"Musisz być zalogowany" przy próbie dodania wydatku** → sesja wygasła, wyloguj się i zaloguj ponownie.
- **AI nie rozpoznaje paragonu** → spróbuj zrobić zdjęcie bliżej, w lepszym świetle, albo użyj opcji "Opisz" i wpisz dane ręcznie.
- **Błąd przy wdrożeniu na Vercel (np. "Build failed")** → kliknij na failed deployment w Vercel, otwórz zakładkę "Build Logs", skopiuj czerwony komunikat błędu i wklej mi go — zdiagnozuję. Najczęstsza przyczyna: brakująca albo źle wpisana zmienna środowiskowa (sprawdź Project Settings → Environment Variables).
