# Laboratorium 4 - Sprawozdanie projektowe

**Przedmiot:** Budowa aplikacji mobilnych z użyciem technologii frontendowych  
**Student / identyfikator:** Marcin Mika / 147511  
**Projekt biznesowy:** MOB-029 - PetCare  
**Framework:** React Native (Expo SDK 58)  
**Data zajęć:** 2026-12-03  
**Repozytorium:** https://github.com/MarcinMikaa/semester-project-mobile-application  
**Commit / tag odpowiadający oddaniu:** tag `lab-04`

## T1. Audyt jakości i plan testów

Najważniejsze funkcje i reguły:
- walidacja czynności: rodzaj i data wymagane (MOB-029-BR-01), poprawne długości i zakres dat (MOB-029-BR-03), data nie z przyszłości,
- blokada usunięcia zwierzęcia, które ma czynności (MOB-029-BR-04),
- liczba czynności zwierzęcia w tygodniu od poniedziałku do niedzieli (MOB-029-BR-02),
- dodawanie, edycja i usuwanie czynności (CRUD).

Możliwe defekty i ich skutki:
 
1. Porównanie dat z "tolerancją" albo w złej strefie czasowej przepuszcza datę z przyszłości. Historia opieki zawiera czynności, których jeszcze nie było.
2. Edycja wykonuje `INSERT` zamiast `UPDATE`. Powstaje duplikat, a podsumowanie tygodnia pokazuje za dużo.
3. Usunięcie zwierzęcia mimo czynności. Czynności wskazują na nieistniejące zwierzę, a historia znika z listy.
4. Czynność z niedzieli 23:59 albo z tygodnia ze zmianą czasu trafia do złego tygodnia. Podsumowanie jest błędne.
5. Błąd zapisu w bazie kończy się wyjątkiem zamiast komunikatu. Użytkownik traci wpisane dane.

| ID      | Funkcja / ryzyko | Rodzaj testu | Warunki / dane | Oczekiwany rezultat | Priorytet |
| ------- | ---------------- | ------------ | -------------- | ------------------- | --------- |
| TEST-01 | walidacja czynności (BR-01, BR-03), defekt 1 | jednostkowy | brak rodzaju i daty, data równa "teraz" i minutę później, 01.01.2000 i 31.12.1999, opis 500 i 501 znaków | błędy tylko dla niepoprawnych danych | wysoki |
| TEST-02 | dodawanie i edycja czynności, defekt 2 | serwis z repozytorium w pamięci | poprawna czynność, edycja istniejącej, edycja nieistniejącej | zapis z obciętym opisem, po edycji nadal jeden rekord, komunikat "Nie znaleziono czynności" | wysoki |
| TEST-03 | usuwanie czynności i błąd zapisu, defekt 5 | serwis | dwa usunięcia tej samej czynności, `insert` rzuca błąd | drugie usunięcie zwraca komunikat, błąd zapisu zwraca "Nie udało się zapisać" | średni |
| TEST-04 | blokada usuwania zwierzęcia (BR-04, reguła indywidualna), defekt 3 | serwis | zwierzę z 2 czynnościami, bez czynności, zaraz po usunięciu jego ostatniej czynności | blokada z liczbą czynności, usunięcie, usunięcie | wysoki |
| TEST-05 | podsumowanie tygodnia (BR-02), defekt 4 | jednostkowy | czynności w niedzielę 23:59 i poniedziałek 00:00, tydzień ze zmianą czasu 25.10.2026 | czynność liczona tylko w swoim tygodniu, zero dla zwierząt bez czynności | średni |

**Uzasadnienie wyboru testów:** Wszystkie reguły z karty są w czystych funkcjach (`src/domain`) i serwisach (`src/services`), więc tam testy dają najwięcej. Najwyższy priorytet mają testy reguł, których złamanie fałszuje albo niszczy dane użytkownika. Dodatkowo testuję wyszukiwanie, filtry i sortowanie (FR-05 do FR-07). Ograniczenia bazy (klucz obcy, `CHECK`) i ekrany sprawdzam ręcznie, bo SQLite i okno wyboru daty działają tylko na urządzeniu. Scenariusze ręczne są w [docs/testing.md](../docs/testing.md).

## T2. Testy automatyczne

Testy uruchamia Jest z presetem `jest-expo`. Serwisy dostają w testach repozytoria w pamięci (`src/test-utils/fakeRepositories.ts`), "teraz" jest stałą datą, a strefa czasowa jest ustawiona na `Europe/Warsaw` w `jest.global-setup.js`. Dzięki temu wynik nie zależy od maszyny ani dnia uruchomienia.

**Polecenie uruchomienia testów:** `npm test`

| Test | Ścieżka do pliku / nazwa | Sprawdzana reguła | Wynik |
| ---- | ------------------------ | ----------------- | ----- |
| 1    | `src/domain/__tests__/validation.test.ts` | pola wymagane (BR-01), długości (BR-03), data nie z przyszłości, granice dat | PASS (9 testów) |
| 2    | `src/services/__tests__/activityService.test.ts` | dodawanie, edycja bez duplikatu, usuwanie, brak rekordu, nieistniejące zwierzę, błąd zapisu | PASS (8 testów) |
| 3    | `src/services/__tests__/petService.test.ts` | blokada usuwania zwierzęcia (BR-04): test negatywny, pozytywny i brzegowy | PASS (5 testów) |
| 4    | `src/domain/__tests__/weeklySummary.test.ts` | liczba czynności w tygodniu (BR-02), granice tygodnia, zmiana czasu | PASS (5 testów) |
| 5    | `src/domain/__tests__/activityFilters.test.ts` | wyszukiwanie, filtry i sortowanie (FR-05 do FR-07) | PASS (5 testów) |

Razem 32 testy w 5 plikach.

**Dowód wykonania (log lub zrzut w repozytorium):**

![Wynik npm test](assets/lab-04/test-lokalnie.png)

**Wykryty / symulowany defekt i poprawka:** Celowo wprowadziłem defekt 1: w `validateActivity` dodałem dobę tolerancji (`> now.getTime() + 24 * 60 * 60 * 1000`), jakby ktoś chciał obejść problem ze strefami czasowymi. `npm test` od razu pokazał 2 nieudane testy: `validateActivity › odrzuca datę z przyszłości, a datę równą "teraz" przyjmuje (granica)` oraz `activityService.update › przy edycji też odrzuca datę z przyszłości`. Zmiana jest w commicie `bf14962`, a przywrócenie poprawnego porównania w `d07feab`.

![Testy wykrywają błąd](assets/lab-04/test-wykryty-blad.png)

## T3. Continuous Integration

Workflow uruchamia się dla każdego `push` i dla pull requestów do `main`. Na `ubuntu-latest` instaluje zależności (`npm ci`), sprawdza typy (`npm run typecheck`), uruchamia ESLint (`npm run lint`) i testy (`npm test -- --ci`). Token GitHuba ma tylko prawo odczytu (`permissions: contents: read`).

**Ścieżka workflow:** [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)

**Link do poprawnego uruchomienia:** [CI #4](https://github.com/MarcinMikaa/semester-project-mobile-application/actions/runs/49656258679)

**Link do nieudanego uruchomienia:** [CI #2](https://github.com/MarcinMikaa/semester-project-mobile-application/actions/runs/49655264990)

**Opis diagnostyki i naprawy:** Przebieg #2 dla commita `bf14962` zakończył się błędem w kroku "Testy". W logu tego kroku są te same 2 nieudane testy co lokalnie. W teście walidacji oczekiwany był komunikat "Data nie może być z przyszłości.", a otrzymano `undefined`, czyli brak błędu. Wskazywało to na warunek daty w `src/domain/validation.ts`, zmieniony w tym commicie. Po przywróceniu porównania `> now.getTime()` (commit `d07feab`) przebieg #4 przeszedł. Przebieg #3 dotyczy tej samej poprawki przed zmianą opisu commita (`git commit --amend` na mojej gałęzi, co dopuszcza `CONTRIBUTING.md`).

![Nieudany przebieg CI](assets/lab-04/ci-czerwone.png)
![Poprawny przebieg CI](assets/lab-04/ci-zielone.png)

**Ograniczenia środowiska / runnera (jeśli występują):** Runner działa w strefie UTC, a aplikacja liczy tygodnie w czasie lokalnym, dlatego testy ustawiają `TZ=Europe/Warsaw`. Na runnerze nie ma emulatora ani natywnego `expo-sqlite`, więc CI nie sprawdza ekranów ani ograniczeń bazy. Linux rozróżnia wielkość liter w nazwach plików, a Windows nie, więc błędny import może przejść lokalnie i nie przejść w CI. Dla pull requesta z tego repozytorium workflow uruchamia się dwa razy, dla `push` i dla `pull_request`.

## T4. Bezpieczeństwo, prywatność i dostępność

Aplikacja przechowuje tylko imię i gatunek zwierzęcia oraz rodzaj, datę i opis czynności, w pliku SQLite na urządzeniu. Bez nich nie działa żadna funkcja z karty. Nie ma konta, sieci, analityki ani uprawnień systemowych. Szczegóły: [docs/security.md](../docs/security.md).

| Obszar                | Stan przed kontrolą | Wykryte ryzyko | Zmiana / uzasadnienie | Dowód |
| --------------------- | ------------------- | -------------- | --------------------- | ----- |
| Dane i prywatność     | opis czynności to dowolny tekst bez żadnej informacji | użytkownik może wpisać dane osobowe do niezaszyfrowanej bazy | wskazówka pod opisem "Nie wpisuj danych osobowych, np. numeru telefonu czy adresu.", opis danych i zagrożeń w `docs/security.md` | [a11y-obramowanie.png](assets/lab-04/a11y-obramowanie.png), commit `19424af` |
| Sekrety / uprawnienia | `.vscode/` w repozytorium, token CI z domyślnymi uprawnieniami | ustawienia edytora w historii, token mógłby zmieniać repozytorium | `.vscode/` usunięte i dodane do `.gitignore`, `permissions: contents: read`, przegląd historii pod kątem sekretów dał tylko fałszywe trafienia (nazwy pakietów i zasady kursu) | [kontrola-sekretow.png](assets/lab-04/kontrola-sekretow.png), commit `857d07f` |
| Dostępność 1          | obramowanie pól, chipów i wyszukiwarki `#d1d9e0`, kontrast 1,43:1 | osoba słabowidząca nie widzi, gdzie jest pole (WCAG wymaga co najmniej 3:1) | kolor `controlBorder` `#818b98`: 3,45:1 na białym i 3,24:1 na tle aplikacji | [a11y-obramowanie.png](assets/lab-04/a11y-obramowanie.png), commit `19424af` |
| Dostępność 2          | przyciski w szczegółach czytane jako "Usuń" i "Edytuj" | z samego "Usuń" nie wiadomo, co zostanie usunięte | etykiety `accessibilityLabel` "Usuń czynność" i "Edytuj czynność"; TalkBack zaznacza przycisk ramką i czyta "Usuń czynność, przycisk" | [a11y-talkback.png](assets/lab-04/a11y-talkback.png), commit `19424af` |
| Dostępność 3          | czcionka systemowa 200% (`font_scale 2.0`) | nazwy rodzajów na liście i przycisk sortowania łamią się w środku słowa ("Pielęgnac-ja", "Od najnow-szych"), etykieta zakładki "Podsumowanie" jest ucięta; nic nie znika ani nie nachodzi na siebie | problem wykryty i opisany, poprawka zaplanowana: data pod nazwą rodzaju, gdy brakuje miejsca (`flexWrap`), krótsze etykiety ("Najnowsze", zakładka "Tydzień") | [a11y-duza-czcionka.png](assets/lab-04/a11y-duza-czcionka.png) |

## T5. Podsumowanie i demonstracja

**Commit / PR:** PR [#10](https://github.com/MarcinMikaa/semester-project-mobile-application/pull/10), Issue [#9](https://github.com/MarcinMikaa/semester-project-mobile-application/issues/9). Commity:
- `4b5c2f2` chore(deps): add jest-expo and eslint
- `d5b9aa0` test: add domain tests for validation, filters and weekly summary
- `fa0391d` test: add service tests for CRUD and delete policy
- `5b52e85` ci: add GitHub Actions workflow
- `bf14962` chore(ci): break date validation to demonstrate failing pipeline
- `d07feab` fix: restore future date validation
- `19424af` fix(a11y): raise control border contrast and add screen reader labels
- `857d07f` chore: stop tracking editor settings
- `21ad1d6` docs: add testing, security and AI usage docs

**Wnioski:** Po audycie zmieniłbym jedną decyzję: ograniczeń bazy (klucz obcy z `ON DELETE RESTRICT`, `CHECK`) nie obejmuje żaden test automatyczny, bo repozytoria SQLite działają tylko na urządzeniu. Dodałbym test integracyjny repozytoriów na prawdziwym SQLite w Node, przez adapter z tym samym API co `expo-sqlite`. Wtedy także reguła BR-04 na poziomie bazy byłaby sprawdzana przy każdym pushu. Celowy błąd pokazał, że testy granic dat są potrzebne: zmiana jednego warunku przeszłaby niezauważona w zwykłym teście ręcznym, a testy i CI wykryły ją w kilka sekund.

Demonstracja na zajęciach:
1. `npm test` lokalnie (32 testy).
2. Zakładka Actions: czerwony przebieg #2 z logiem nieudanych testów, potem zielony #4.
3. W aplikacji: formularz czynności z ciemniejszym obramowaniem i wskazówką pod opisem, a w szczegółach przycisk "Usuń" czytany przez TalkBack jako "Usuń czynność".

## Lista kontrolna przed oddaniem

- [x] Minimum 5 sensownych testów automatycznych, z asercjami.
- [x] Testy obejmują walidację, CRUD i indywidualną regułę biznesową.
- [x] Testy uruchamiają się lokalnie.
- [x] CI uruchamia się dla `push` i `pull_request`.
- [x] Udokumentowano poprawny i niepoprawny przebieg CI.
- [x] Wykonano audyt prywatności, bezpieczeństwa i dostępności.
- [x] Wprowadzono przynajmniej jedną poprawkę jakościową.
- [x] W repozytorium są dowody wykonania i odnośniki do zmian.
- [x] Sprawozdanie zapisano jako `reports/lab-04.md`.

## Użycie narzędzi AI (jeżeli dotyczy)

**Narzędzie i zakres wsparcia:** Claude pomgół mi lepiej zrozumieć co uwzględnić w testach i jak powinno się je lepiej napisać. Dodatkowo pomoc przy redagowaniu tekstu.
**Jak zweryfikowano wynik:** `npm test`, przebiegi CI w GitHub Actions (poprawny i celowo zepsuty), kontrole na emulatorze.  
**Elementy wykonane samodzielnie:** ręczne przepisanie kodu, demonstracja błędu w CI, kontrole TalkBack i dużej czcionki, zrzuty ekranu i wszystkie operacje Git.