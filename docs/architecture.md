# Architektura aplikacji PetCare

## Struktura projektu

```text
src/
├── app/                          ekrany (expo-router)
│   ├── _layout.tsx               stos nawigacji, otwarcie bazy, migracja, komunikat po zapisie
│   ├── (tabs)/
│   │   ├── _layout.tsx           zakładki Czynności, Plan, Zwierzęta i Tydzień
│   │   ├── index.tsx             lista wykonanych czynności z wyszukiwaniem, filtrami i sortowaniem
│   │   ├── plan.tsx              zaplanowane czynności: zaległe i nadchodzące
│   │   ├── pets.tsx              lista zwierząt
│   │   └── summary.tsx           liczba czynności zwierząt w tygodniu, po rozwinięciu ich lista
│   ├── activity/
│   │   ├── [id].tsx              szczegóły czynności, oznaczanie jako wykonanej, edycja i usuwanie
│   │   └── form.tsx              formularz czynności (dodawanie i edycja)
│   └── pet/
│       └── form.tsx              formularz zwierzęcia (dodawanie, edycja i usuwanie)
├── components/                   komponenty wielokrotnego użytku
│   ├── ActivityFiltersPanel.tsx  wyszukiwanie, filtry i sortowanie listy czynności
│   ├── ActivityListItem.tsx      element listy czynności (także zaległej)
│   ├── ChoiceChips.tsx           wybór jednej wartości z listy
│   ├── DateTimeField.tsx         wybór daty i godziny
│   ├── EmptyState.tsx            komunikat pustej listy lub błędu
│   ├── ErrorBanner.tsx           błąd całego formularza
│   ├── FlashBanner.tsx           krótki komunikat po zapisie lub usunięciu
│   ├── FormField.tsx             pole tekstowe z etykietą i błędem
│   ├── LoadingState.tsx          wskaźnik wczytywania
│   └── PrimaryButton.tsx         przycisk (warianty: główny, drugorzędny, usuwanie)
├── constants/theme.ts            kolory, odstępy, rozmiary czcionek
├── domain/                       czysty TypeScript, bez Reacta i bazy
│   ├── __tests__/                testy walidacji, filtrów, statusu i podsumowania tygodnia (Jest)
│   ├── types.ts                  encje i rodzaje czynności
│   ├── validation.ts             reguły walidacji
│   ├── dates.ts                  formatowanie dat
│   ├── activityFilters.ts        wyszukiwanie, filtrowanie i sortowanie czynności
│   ├── activityStatus.ts         wykonane i zaplanowane czynności, zaległe terminy
│   └── weeklySummary.ts          tydzień od poniedziałku, czynności i ich liczba dla każdego zwierzęcia
├── services/                     operacje biznesowe
│   ├── __tests__/                testy CRUD i blokady usuwania z repozytoriami w pamięci
│   ├── petService.ts             w tym blokada usuwania zwierzęcia z czynnościami
│   ├── activityService.ts
│   └── result.ts                 wynik operacji: dane albo błędy
├── test-utils/                   repozytoria w pamięci używane tylko w testach
├── hooks/                        połączenie ekranów z serwisami
│   ├── useServices.ts            składa serwisy z repozytoriami
│   ├── useFocusQuery.ts          pobieranie danych przy wejściu na ekran
│   ├── useFlashMessage.ts        globalny komunikat po zapisie lub usunięciu
│   ├── usePets.ts
│   └── useActivities.ts
└── data/                         dostęp do danych
    ├── database.ts               migracje i ustawienia SQLite
    ├── petRepository.ts
    └── activityRepository.ts
```

## Warstwy i przepływ danych

```mermaid
flowchart TD
  subgraph UI["Ekrany i komponenty UI (src/app, src/components)"]
    AL["Lista czynności"]
    AD["Szczegóły czynności"]
    AF["Formularz czynności"]
    PN["Plan"]
    PL["Lista zwierząt"]
    PF["Formularz zwierzęcia"]
    SU["Podsumowanie tygodnia"]
  end
  subgraph STATE["Stan ekranów (src/hooks)"]
    H["useActivities, usePets<br/>pobieranie danych przy wejściu na ekran"]
  end
  subgraph LOGIC["Logika aplikacji (src/services, src/domain)"]
    S["activityService, petService"]
    V["walidacja, filtry, status czynności, podsumowanie tygodnia"]
  end
  subgraph DATA["Dostęp do danych (src/data)"]
    R["activityRepository, petRepository"]
  end
  DB[("SQLite (expo-sqlite)<br/>plik na urządzeniu")]

  UI -->|"akcja użytkownika"| H
  H -->|"wywołanie operacji"| S
  S -->|"sprawdzenie danych"| V
  S -->|"zapis / odczyt"| R
  R -->|"zapytania SQL z parametrami"| DB
  DB -->|"wiersze"| R
  R -->|"obiekty Pet / CareActivity"| S
  S -->|"wynik: dane albo błędy"| H
  H -->|"stan do wyświetlenia"| UI
```

Zależności idą tylko w jedną stronę: ekrany korzystają z hooków, hooki z serwisów, a serwisy z repozytoriów i domeny. Domena nie importuje niczego z Reacta ani z bazy, więc walidację, filtry i podsumowanie tygodnia można testować w Node bez emulatora. Repozytoria są jedynym miejscem z zapytaniami SQL i to w nich nazwy kolumn (`pet_id`) zamieniają się na pola obiektów (`petId`).

## Model danych

| Encja | Pole | Typ | Wymagane | Znaczenie |
| --- | --- | --- | --- | --- |
| Pet (zwierzę), tabela `pets` | id | UUID (tekst) | Tak | lokalny identyfikator |
| | name | tekst, od 1 do 50 znaków | Tak | imię zwierzęcia |
| | species | tekst, od 1 do 50 znaków | Tak | gatunek, np. pies, kot |
| CareActivity (czynność opiekuńcza), tabela `care_activities` | id | UUID (tekst) | Tak | lokalny identyfikator |
| | petId | UUID, klucz obcy do `pets.id` | Tak | zwierzę, którego dotyczy czynność |
| | kind | tekst z listy: feeding, walk, vet_visit, medication, grooming, other | Tak | rodzaj czynności (w interfejsie po polsku) |
| | date | tekst ISO 8601 w UTC | Tak | data i godzina wykonania albo termin zaplanowanej czynności |
| | description | tekst, od 1 do 500 znaków | Tak | opis czynności |
| | status | tekst: done albo planned, domyślnie done | Tak | czynność wykonana albo zaplanowana |

Jedno zwierzę ma wiele czynności (relacja 1:N). Spójność pilnują dwie warstwy. Serwis przed zapisem czynności sprawdza, czy zwierzę istnieje, a przed usunięciem zwierzęcia liczy jego czynności i blokuje usunięcie z komunikatem. Baza ma klucz obcy z `ON DELETE RESTRICT` oraz ograniczenia `CHECK` na rodzaj i status czynności. SQLite domyślnie nie sprawdza kluczy obcych, dlatego `database.ts` przy każdym otwarciu połączenia wykonuje `PRAGMA foreign_keys = ON`. Wersja schematu jest zapisana w `PRAGMA user_version`, więc kolejne migracje dopisuje się jako nowe kroki bez utraty danych.

Wersja 2 schematu dodaje kolumnę `status` poleceniem `ALTER TABLE ... ADD COLUMN` z wartością domyślną `'done'` i ograniczeniem `CHECK`. Istniejące wpisy stają się więc wykonanymi czynnościami, a tabeli nie trzeba przebudowywać. Każdy krok migracji ustawia `user_version` w tej samej transakcji co zmianę schematu. Jeśli krok się nie powiedzie, wycofuje się w całości i przy następnym uruchomieniu wykona od nowa. Bez tego aplikacja próbowałaby drugi raz dodać istniejącą kolumnę.

Wykonana czynność nie może mieć daty z przyszłości. Zaplanowana może mieć termin najwyżej 365 dni naprzód, a jej termin może też już minąć: wtedy jest zaległa. Lista Czynności i podsumowanie tygodnia pokazują tylko wykonane czynności, a zakładka Plan tylko zaplanowane. Oznaczenie jako wykonanej zmienia status, a termin z przyszłości zamienia na chwilę oznaczenia.

## Zarządzanie stanem

| Stan | Gdzie | Czas życia |
| --- | --- | --- |
| zwierzęta i czynności | SQLite (`petcare.db`) | trwały, jedyne źródło prawdy |
| wartości i błędy formularza | `useState` w ekranie formularza | do zapisu albo wyjścia z ekranu |
| wyszukiwanie, filtry, sortowanie | `useState` w liście czynności | do restartu aplikacji |
| wybrany tydzień i rozwinięte zwierzęta w podsumowaniu | `useState` w ekranie podsumowania | do restartu aplikacji |
| komunikat po zapisie lub usunięciu | moduł `useFlashMessage` (`useSyncExternalStore`) | 3 sekundy |

Listy, szczegóły i podsumowanie pobierają dane przez `useFocusQuery` przy każdym wejściu na ekran, więc po zapisie, edycji lub usunięciu i powrocie zawsze pokazują aktualny stan bazy. Między ekranami przekazywany jest tylko identyfikator rekordu w trasie, a ekran sam wczytuje dane. Komunikat po zapisie jest globalny, bo formularz zamyka się zaraz po zapisie i nie mógłby go pokazać.

## Nawigacja

```mermaid
flowchart LR
  subgraph TABS["Zakładki"]
    AL["Lista czynności<br/>(tabs)/index.tsx"]
    PN["Plan<br/>(tabs)/plan.tsx"]
    PL["Lista zwierząt<br/>(tabs)/pets.tsx"]
    SU["Podsumowanie<br/>(tabs)/summary.tsx"]
  end
  AL -- "dotknięcie czynności" --> AD["Szczegóły czynności<br/>activity/[id].tsx"]
  AL -- "przycisk Dodaj" --> AF["Formularz czynności<br/>activity/form.tsx"]
  PN -- "dotknięcie czynności" --> AD
  PN -- "przycisk Dodaj (status: zaplanowana)" --> AF
  AD -- "Edytuj" --> AF
  AF -- "Zapisz (nowa)" --> AL
  AF -- "Zapisz (edycja)" --> AD
  AD -- "Usuń po potwierdzeniu" --> AL
  PL -- "przycisk Dodaj lub dotknięcie zwierzęcia" --> PF["Formularz zwierzęcia<br/>pet/form.tsx"]
  PF -- "Zapisz / Usuń" --> PL
  AF -. "brak zwierząt: Dodaj zwierzę" .-> PF
  SU -. "brak zwierząt: Dodaj zwierzę" .-> PF
```

## Decyzje projektowe

| Decyzja | Wybrane rozwiązanie | Alternatywa | Uzasadnienie |
| --- | --- | --- | --- |
| Zarządzanie stanem | stan w hookach Reacta, listy pobierają dane z bazy przy każdym wejściu na ekran (`useFocusEffect`), a stan formularza i filtrów jest lokalny w ekranie | Zustand (globalny magazyn stanu) | baza jest jedynym źródłem prawdy, więc dodatkowa kopia danych w pamięci nie jest potrzebna. To też jedna zależność mniej |
| Przechowywanie danych | SQLite przez `expo-sqlite`, wersja schematu w `PRAGMA user_version` | AsyncStorage (zapis klucz-wartość w JSON) | relacja zwierzę-czynności wymaga klucza obcego i blokady usuwania |
| Nawigacja | expo-router: zakładki Czynności, Plan, Zwierzęta i Tydzień, a w nich stos ekranów | React Navigation konfigurowana ręcznie | expo-router jest w szablonie projektu, trasy wynikają z nazw plików, a id rekordu przechodzi w adresie trasy |
| Separacja logiki od UI | ekrany wywołują serwisy, serwisy korzystają z repozytoriów, a repozytoria z SQLite, walidacja, filtry i podsumowanie to czyste funkcje TypeScript | logika i zapytania bezpośrednio w komponentach ekranów | reguły da się testować bez emulatora i działają tak samo na wielu ekranach |
| Usuwanie zwierzęcia | blokada, gdy zwierzę ma czynności: serwis zwraca komunikat z ich liczbą, a baza ma `ON DELETE RESTRICT` | usuwanie kaskadowe | karta wymaga blokady z czytelnym komunikatem, kaskada skasowałaby historię opieki bez ostrzeżenia |
| Wyszukiwanie, filtry, sortowanie | czysta funkcja `applyActivityFilters` na liście pobranej z bazy | zapytanie SQL z `WHERE` i `ORDER BY` dla każdej zmiany filtra | jeden użytkownik ma najwyżej kilkaset rekordów, które lista i tak pobiera, czystą funkcję łatwo przetestować |
| Planowanie czynności | kolumna `status` (`done` albo `planned`) w tej samej tabeli | zezwolenie na daty z przyszłości bez statusu | bez statusu zaplanowana czynność, która się nie odbyła, po terminie trafiłaby do historii i podsumowania jako wykonana, a reguła "wykonana nie z przyszłości" przestałaby działać |
| Edycja | ten sam formularz co przy dodawaniu, tryb wynika z `id` w trasie, zapis przez `UPDATE ... WHERE id = ?` | osobny ekran edycji | mniej kodu, te same walidacje, edycja nigdy nie wywołuje `INSERT`, więc nie tworzy duplikatu |

## Testy i CI

Testy w Jest (preset `jest-expo`) sprawdzają domenę i serwisy, bez ekranów i bez SQLite. Serwisy dostają repozytoria jako parametr, więc w testach podajemy repozytoria w pamięci z `src/test-utils`. Workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) przy każdym `push` i pull requeście instaluje zależności i uruchamia `typecheck`, `lint` i testy. Szczegóły w [`testing.md`](testing.md).

## Ograniczenia

- **Pobieranie przy każdym wejściu na ekran.** Listy wczytują dane z bazy za każdym razem, gdy ekran staje się aktywny, a filtry działają w pamięci na całej liście. Przy kilkuset rekordach to nie problem, ale przy dużej liczbie danych potrzebne byłoby stronicowanie i filtrowanie w SQL.
- **Sortowanie po imieniu.** Zwierzęta są sortowane przez `COLLATE NOCASE` z SQLite, które rozpoznaje tylko litery ASCII. Imiona zaczynające się od polskiej litery, np. Łatka, mogą więc trafić na koniec listy.