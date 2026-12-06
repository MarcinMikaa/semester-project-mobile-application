# Sprawozdanie - Laboratorium 3

**Przedmiot:** Budowa aplikacji mobilnych z użyciem technologii frontendowych  
**Student / identyfikator:** Marcin Mika / 147511  
**Projekt biznesowy:** MOB-029 - PetCare  
**Framework:** React Native (Expo SDK 58)  
**Data zajęć:** 2026-11-19  
**Repozytorium:** https://github.com/MarcinMikaa/semester-project-mobile-application  
**Commit / tag odpowiadający oddaniu:** tag `lab-03`

## T1. Analiza zmian w architekturze interfejsu

**Odpowiedź:**

Problem: po edycji lub usunięciu czynności lista, szczegóły i podsumowanie tygodnia muszą pokazać aktualne dane.

Przy ręcznej manipulacji widokiem po zapisie trzeba by znaleźć na liście element z id czynności i podmienić jego treść, a potem zrobić to samo w szczegółach i w liczniku podsumowania. Po usunięciu trzeba by jeszcze usuąnć wiersz i pokazać komunikat, gdy lista jest pusta. Każde takie miejsce trzeba pamiętać osobno, więc łatwo jedno pominąć.

W PetCare dane zawsze pochodzą z bazy. Hook `useFocusQuery` (`src/hooks/useFocusQuery.ts`) przy wejściu na ekran pobiera dane z SQLite i ustawia stan, a React sam odświeża widok. Używają go lista, szczegóły i podsumowanie (przez `useActivities` i `useActivity`). Formularz po zapisie wywołuje tylko `router.back()` i nie musi wiedzieć, które ekrany pokazują czynność.

Zaletą jest jedno źródło danych i brak ręcznej synchronizacji. Nowy ekran podsumowania zadziałał bez zmian w formularzu. Kosztem jest dodatkowy odczyt z bazy przy każdym wejściu na ekran. Odpowiedź przychodzi asynchronicznie, dlatego `useFocusQuery` ma flagę `active`, żeby spóźniona odpowiedź nie nadpisała stanu po wyjściu z ekranu.

**Dowód w repozytorium:** `src/hooks/useFocusQuery.ts`, `src/hooks/useActivities.ts`, `src/app/activity/form.tsx` (`handleSave`), commit `5a60743` feat(activities): edit and delete activity

## T2. Implementacja Create i Read oraz przepływ danych

- Encja główna: czynność opiekuńcza (`CareActivity`, tabela `care_activities`)
- Model danych i identyfikator rekordu: `id` (UUID z `expo-crypto`), `petId` (klucz obcy do `pets.id`), `kind` (rodzaj z listy), `date` (ISO 8601 w UTC), `description` (od 1 do 500 znaków)
- Ścieżka operacji Create: `activity/form.tsx` (`handleSave`) -> `activityService.create` -> walidacja (`validateActivity`) i sprawdzenie zwierzęcia -> `activityRepository.insert` -> komunikat "Dodano czynność." i powrót do listy
- Ścieżka operacji Read: SQLite -> `activityRepository.getAll` (od najnowszej) -> `useActivities` -> lista w `(tabs)/index.tsx` -> szczegóły `activity/[id].tsx` z id w trasie -> `activityRepository.getById`
- Jak odróżniasz pustą listę od błędu odczytu? `useFocusQuery` zwraca osobno `data` i `error`. Przy błędzie ekran pokazuje "Nie udało się wczytać czynności." i przycisk "Spróbuj ponownie". Przy pustej liście pokazuje "Nie masz jeszcze żadnych czynności." i przycisk "Dodaj czynność". Gdy nic nie pasuje do wyszukiwania, pojawia się przycisk "Wyczyść filtry".

Create i Read powstały w laboratorium 2. W laboratorium 3 walidacja i sprawdzenie zwierzęcia trafiły do wspólnej funkcji `prepare`, z której korzysta też edycja.

**Dowody:** commity z laboratorium 2: `bb9d998`, `543a225`, `92388d4`; zrzut [m1-dodanie.png](assets/lab-03/m1-dodanie.png)

## T3. Implementacja Update i Delete

**Odpowiedź:**

1. Edycja otwiera ten sam formularz z `id` w trasie i zapisuje przez `UPDATE ... WHERE id = ?`. W trybie edycji formularz nie wywołuje `INSERT`, więc duplikat nie powstanie. Jeśli rekordu już nie ma, pojawia się "Nie znaleziono czynności". Przed podwójnym naciśnięciem "Zapisz" chroni `useRef`.
2. Po zapisie pojawia się "Zapisano zmiany." i aplikacja wraca do szczegółów. Szczegóły, lista i podsumowanie pobierają dane przy wejściu na ekran, więc od razu pokazują nowe wartości.
3. Przycisk "Usuń" w szczegółach otwiera okno potwierdzenia z opisem czynności. Po potwierdzeniu czynność znika z bazy i z listy, a na ekranie pojawia się "Usunięto czynność.". Zwierzęcia z czynnościami nie da się usunąć: serwis liczy czynności i pokazuje np. "Nie można usunąć zwierzęcia Burek, bo ma 2 czynności.". Klucz obcy z `ON DELETE RESTRICT` blokuje to też w bazie.
4. Karta wymaga blokady (MOB-029-BR-04). Usuwanie kaskadowe skasowałoby historię opieki bez ostrzeżenia, a blokada wymaga najpierw usunięcia czynności.

**Dowody:** `src/services/activityService.ts`, `src/services/petService.ts`, `src/data/activityRepository.ts`, `src/app/activity/[id].tsx`, `src/app/pet/form.tsx`; commity `431a994` feat(data): add update, delete and count to repositories, `8052277` feat(domain): add update and delete to services, `5a60743` feat(activities): edit and delete activity, `73f444a` feat(pets): delete pet with confirmation

## T4. Walidacja i reguła biznesowa

| Pole / operacja | Warunek poprawności | Zachowanie przy błędzie | Lokalizacja implementacji |
| --------------- | ------------------- | ----------------------- | ------------------------- |
| Rodzaj i data czynności | rodzaj i data muszą być podane (MOB-029-BR-01) | brak zapisu, komunikat pod polem, np. "Wybierz rodzaj czynności." | `validateActivity` w `src/domain/validation.ts` |
| Data czynności | nie z przyszłości i nie przed 01.01.2000 | "Data nie może być z przyszłości." | `validateActivity` |
| Opis, imię, gatunek | niepuste; opis do 500 znaków, imię i gatunek do 50 (MOB-029-BR-03) | "Podaj opis czynności.", "Podaj imię zwierzęcia." | `validateActivity`, `validatePet` |
| Zwierzę czynności | zwierzę musi istnieć (MOB-029-BR-04) | "Wybrane zwierzę nie istnieje." | `activityService`, klucz obcy w bazie |
| Usunięcie zwierzęcia | zwierzę nie może mieć czynności (MOB-029-BR-04) | okno z informacją o liczbie czynności, zwierzę zostaje | `petService.remove`, `ON DELETE RESTRICT` |

**Dlaczego sama blokada przycisku w UI nie wystarcza?**

Te same reguły muszą działać przy dodawaniu, przy edycji i w testach, a blokada w UI pilnuje tylko jednego ekranu. Bywa też zawodna. Wyłączenie przycisku przez stan działa dopiero po ponownym renderze, a na Androidzie w wyborze godziny nie ma limitu, więc godzinę z przyszłości odrzuca dopiero serwis. Dlatego reguły są w serwisach, a ostatnim zabezpieczeniem są ograniczenia bazy.

## T5. Stan aplikacji, trwałość i obsługa błędów

- Wskaż przykład stanu tymczasowego i stanu trwałego: tymczasowe są wartości formularza, filtry listy, wybrany tydzień i komunikat po zapisie; trwałe są zwierzęta i czynności w pliku SQLite `petcare.db`.
- Jak dane są odczytywane po ponownym uruchomieniu aplikacji? `SQLiteProvider` w `src/app/_layout.tsx` otwiera bazę i uruchamia migrację, która włącza klucze obce i sprawdza wersję schematu. Potem ekrany pobierają dane przez `useFocusQuery` (test M5).
- Jak obsługujesz stany: pusto, ładowanie, błąd, sukces? Pusta lista: `EmptyState` z przyciskiem dodania. Ładowanie: `LoadingState`. Błąd: komunikat z przyciskiem "Spróbuj ponownie" albo `ErrorBanner` w formularzu. Sukces: `FlashBanner`, np. "Zapisano zmiany.".
- Co stanie się, gdy zapis do magazynu danych się nie powiedzie? Serwis łapie wyjątek i zwraca "Nie udało się zapisać. Spróbuj ponownie.". Formularz zostaje otwarty z danymi i można spróbować jeszcze raz, a lista nie pokazuje rekordu, którego nie ma w bazie.

**Dowody:** `src/hooks/useFocusQuery.ts`, `src/hooks/useFlashMessage.ts`, `src/components/FlashBanner.tsx`, `src/services/result.ts`; commit `6ab4cfd` feat(ui): show message after save and delete

## T6. Weryfikacja manualna i refleksja

Testy na emulatorze Androida w Expo Go, po wyczyszczeniu danych aplikacji.

| ID  | Scenariusz i dane testowe              | Oczekiwany rezultat | Faktyczny rezultat | PASS/FAIL | Dowód |
| --- | -------------------------------------- | ------------------- | ------------------ | --------- | ----- |
| M1  | Dodanie czynności: Burek, Spacer, opis "Spacer w parku" | czynność na liście i w szczegółach | czynność widoczna, komunikat "Dodano czynność." | PASS | [m1-dodanie.png](assets/lab-03/m1-dodanie.png) |
| M2  | Zapis pustego formularza | zapis zablokowany, komunikaty pod polami | brak zapisu, komunikaty przy zwierzęciu, rodzaju i opisie | PASS | [m2-walidacja.png](assets/lab-03/m2-walidacja.png) |
| M3  | Edycja: rodzaj Karmienie, opis "Karma mokra" | nowe wartości, brak duplikatu | nowe wartości w szczegółach i na liście | PASS | [m3-edycja.png](assets/lab-03/m3-edycja.png) |
| M4  | Usunięcie czynności (najpierw "Anuluj", potem "Usuń") | po potwierdzeniu czynność znika z listy | zgodny z oczekiwanym | PASS | [m4-potwierdzenie.png](assets/lab-03/m4-potwierdzenie.png), [m4-po-usunieciu.png](assets/lab-03/m4-po-usunieciu.png) |
| M5  | Zamknięcie i ponowne uruchomienie Expo Go | dane i powiązania zostają | dane bez zmian | PASS | [m5-po-restarcie.png](assets/lab-03/m5-po-restarcie.png) |
| M6  | Usunięcie zwierzęcia Burek, które ma 2 czynności | usunięcie zablokowane z komunikatem | okno "Nie można usunąć zwierzęcia Burek, bo ma 2 czynności", zwierzę zostaje | PASS | [m6-blokada.png](assets/lab-03/m6-blokada.png) |

Sprawdziłem też wyszukiwanie, filtry, sortowanie i podsumowanie tygodnia:

![Wyszukiwanie i filtry](assets/lab-03/wyszukiwanie.png)
![Podsumowanie tygodnia](assets/lab-03/podsumowanie.png)

**Najtrudniejszy problem i sposób jego rozwiązania (3–6 zdań):** Przycisk "Zapisz" był wyłączany przez stan `saving`, ale stan działa dopiero po ponownym renderze. Dwa szybkie naciśnięcia mogły więc zapisać dwie takie same czynności. Dodałem `useRef`, który zmienia się od razu i blokuje drugi zapis. Po udanym zapisie blokada zostaje, bo ekran się zamyka.

## Podsumowanie i samoocena

- Zaimplementowane funkcjonalności: pełny CRUD czynności, dodawanie, edycja i usuwanie zwierząt z blokadą, wyszukiwanie, filtry, sortowanie, podsumowanie tygodnia, komunikaty po zapisie i usunięciu, trwały zapis w SQLite.
- Znane ograniczenia / błędy: aplikacja jest testowana tylko na Androidzie, imiona zaczynające się od polskiej litery sortują się na końcu, obramowanie pól ma za niski kontrast, brakuje testów automatycznych.

## Materiały dowodowe i historia pracy

- Issue: [#7](https://github.com/MarcinMikaa/semester-project-mobile-application/issues/7)
- Pull Request: [#4](https://github.com/MarcinMikaa/semester-project-mobile-application/pull/8)
- Commity:
  - `431a994` feat(data): add update, delete and count to repositories
  - `8052277` feat(domain): add update and delete to services
  - `6ab4cfd` feat(ui): show message after save and delete
  - `5a60743` feat(activities): edit and delete activity
  - `73f444a` feat(pets): delete pet with confirmation
  - `22ffc13` feat: add search, filters, sorting and weekly summary
- Architektura: [docs/architecture.md](../docs/architecture.md)
- Zrzuty ekranu: `reports/assets/lab-03/`

## Użycie narzędzi AI (jeżeli dotyczy)

**Narzędzie i zakres wsparcia:** Pomoc w zaplanowaniu wyszukiwania i podsumowania tygodnia. Rozwiązanie błędów budowy aplikacji.
**Jak zweryfikowano wynik:** `npx tsc --noEmit` i testy ręczne od M1 do M6 na emulatorze.  
**Elementy wykonane samodzielnie:** Pisanie kodu, testy na emulatorze i wszystkie operacje Git.