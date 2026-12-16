# Testy

## Uruchomienie

```powershell
npm test
npm run typecheck
npm run lint
```

Te same trzy kroki wykonuje CI w GitHub Actions ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) dla każdego `push` i każdego pull requesta do `main`.

## Testy automatyczne

46 testów w 6 plikach. Testują logikę z `src/domain` i serwisy z `src/services`, bo tam są wszystkie reguły z karty. Ekrany tylko wyświetlają wyniki.

| Plik | Co sprawdza | Wymagania |
| --- | --- | --- |
| `src/domain/__tests__/validation.test.ts` | walidacja czynności i zwierzęcia: pola wymagane, data z przyszłości, granice dat (równo "teraz", 01.01.2000, termin +365 dni) i długości (500/501, 50/51 znaków), status | BR-01, BR-03, FR-08 |
| `src/domain/__tests__/activityStatus.test.ts` | zaległy termin (granica: minuta przed "teraz"), podział planu na zaległe i nadchodzące, oznaczenie jako wykonanej | planowanie (v1.1.0) |
| `src/domain/__tests__/activityFilters.test.ts` | wyszukiwanie w opisie (wielkość liter, polskie znaki), filtr po zwierzęciu i rodzaju, sortowanie w obu kierunkach | FR-05, FR-06, FR-07 |
| `src/domain/__tests__/weeklySummary.test.ts` | początek tygodnia, granica niedziela 23:59 / poniedziałek 00:00, tydzień ze zmianą czasu, liczenie czynności także z zerem, pomijanie zaplanowanych, przypisanie czynności do zwierząt w kolejności od poniedziałku | FR-10, BR-02 |
| `src/services/__tests__/activityService.test.ts` | dodawanie, edycja bez duplikatu, usuwanie, brak rekordu, nieistniejące zwierzę, błąd zapisu w bazie, zaplanowana czynność, oznaczenie jako wykonanej | FR-01, FR-08, BR-01, BR-04 |
| `src/services/__tests__/petService.test.ts` | dodawanie i edycja zwierzęcia; blokada usunięcia zwierzęcia z czynnościami: test negatywny, pozytywny i brzegowy | FR-02, BR-04 |

Zasady, które sprawiają, że testy są powtarzalne:

- **Stała chwila "teraz".** Walidacja i serwis czynności dostają `now` jako parametr, więc test podaje stałą datę zamiast zegara komputera.
- **Stała strefa czasowa.** `jest.global-setup.js` ustawia `TZ=Europe/Warsaw`. Runner GitHub Actions działa w UTC, a aplikacja liczy tygodnie w czasie lokalnym.
- **Repozytoria w pamięci.** Serwisy dostają repozytoria jako parametr, więc testy podają `src/test-utils/fakeRepositories.ts` (dane w `Map`) zamiast SQLite. Moduł `expo-sqlite` działa tylko na urządzeniu.
- **Przewidywalne identyfikatory.** Zamiast losowych UUID testy dostają `id-1`, `id-2` itd.

## Scenariusze ręczne

Na emulatorze Androida (Medium Phone, API 37) w Expo Go, po wyczyszczeniu danych aplikacji (`adb shell pm clear host.exp.exponent`).

| ID | Obszar | Kroki | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- | --- |
| M1 | dodawanie | dodaj zwierzę Burek, potem czynność: Burek, Spacer, opis "Spacer w parku" | czynność na liście i w szczegółach, komunikat "Dodano czynność." | PASS |
| M2 | walidacja | w formularzu czynności naciśnij "Zapisz" bez wypełniania pól | brak zapisu, komunikaty pod polami | PASS |
| M3 | edycja | zmień rodzaj na Karmienie i opis na "Karma mokra" | nowe wartości w szczegółach i na liście, brak duplikatu | PASS |
| M4 | usuwanie | "Usuń" w szczegółach, najpierw "Anuluj", potem "Usuń" | po anulowaniu bez zmian, po potwierdzeniu czynność znika | PASS |
| M5 | trwałość | zamknij Expo Go z listy ostatnich aplikacji i uruchom ponownie | dane i imiona zwierząt przy czynnościach bez zmian | PASS |
| M6 | reguła BR-04 | usuń zwierzę Burek, które ma 2 czynności | usunięcie zablokowane z komunikatem o liczbie czynności | PASS |
| M7 | wyszukiwanie i filtry | wpisz "karma", włącz filtr zwierzęcia | lista zawężona, napis "Wyniki: X z Y" | PASS |
| M8 | podsumowanie tygodnia | otwórz zakładkę Podsumowanie | liczba czynności każdego zwierzęcia w bieżącym tygodniu, także 0 | PASS |

Zrzuty: [`reports/assets/lab-03/`](../reports/assets/lab-03/).

Scenariusze wersji 1.1.0 (planowanie i poprawki iOS). M9 na emulatorze z danymi z wersji 1.0.0, bez czyszczenia danych. M12 na iPhonie, pozostałe na obu urządzeniach.

| ID | Obszar | Kroki | Oczekiwany wynik | Wynik |
| --- | --- | --- | --- | --- |
| M9 | migracja bazy | uruchom nową wersję na emulatorze z danymi z wersji 1.0.0 | wszystkie wcześniejsze czynności w zakładce Czynności, zakładka Plan pusta | PASS |
| M10 | planowanie | Plan → Dodaj, status "Zaplanowana", termin jutro | czynność w sekcji "Nadchodzące", nie ma jej w Czynnościach ani w Tygodniu | PASS |
| M11 | zaległa i wykonanie | zaplanuj czynność z terminem wczoraj, otwórz ją i naciśnij "Oznacz jako wykonaną" | najpierw w sekcji "Zaległe", po oznaczeniu w zakładce Czynności | PASS |
| M12 | iOS | otwórz formularz zwierzęcia, formularz czynności i szczegóły czynności | pierwsze pole pod nagłówkiem, przycisk wstecz to sama strzałka | PASS |
| M13 | lista w podsumowaniu | w zakładce Tydzień dotknij zwierzęcia z czynnościami, potem jeszcze raz | rozwija się lista: rodzaj, data i godzina, pełny opis; drugie dotknięcie ją zwija; zwierzę z zerem się nie rozwija | PASS |

## Czego testy nie obejmują

- **Ograniczenia bazy i migracje** (klucz obcy z `ON DELETE RESTRICT`, `CHECK` na rodzaj i status, migracja do wersji 2) działają tylko w SQLite na urządzeniu, więc sprawdzają je testy ręczne M6 i M9, a nie Jest.
- **Ekrany i systemowe okno wyboru daty** nie mają testów automatycznych. Okno daty na Androidzie jest poza drzewem Reacta i wymagałoby testu end-to-end na emulatorze.