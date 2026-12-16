# Laboratorium 3 - sprawozdanie teoretyczne

**Imię i nazwisko:**  Marcin Mika
**Grupa:**  41_Inf_FD_ST_7
**Data:**  19.11.2026 r.

## T1. Ewolucja technologii frontendowych

1. Wybierz **trzy istotne zmiany** w rozwoju interfejsów: od klasycznych stron WWW do współczesnych aplikacji mobilnych.
2. Dla każdej wskaż: problem wcześniejszego podejścia, nowe rozwiązanie oraz nowy koszt/ograniczenie.
3. Wskaż jedną zmianę, która Twoim zdaniem miała największy wpływ na sposób projektowania aplikacji CRUD. Uzasadnij wybór.

| Zmiana / okres | Problem wcześniejszego podejścia | Co się poprawiło? | Jaki nowy problem powstał? |
| -------------- | -------------------------------- | ----------------- | -------------------------- |
| Osobne aplikacje natywne na aplikacje wieloplatformowe na przełomie roku 2015 (React Native)   | każda platforma wymagała osobnego języka, osobna praca na każdą platformę, co wymagało najczęsciej dwóch osobnych zespołów, którzy utrzymywali by aplikację                      | Możliwość pisania jednego kodu w TS z natywnymi komponentami i dostępem do natywnych funkcji telefonu, zarówno na systemie Android jak i IOS     | Zaczęto mocno eksperymentować z wieloplatformowością, ale złożone aplikacje nadal wymagały natywnego podejścia               |
| Wykorzystywanie JQuery do ręcznej manipulacji drzewem DOM do deklaratywnych komponentów, na przełomie lat 2013   | każdą zmianę danych trzeba było ręcznie przenieść między każdym miejscem, przez co łatwo było coś pominąć                      | widok w każdym elemencie wynika ze stanu, więc komponenty można używać wielokrotnie       | trzeba było poznać i zrozumieć renderowanie i efekty, gdzie projekt zaczął wymagać narzędzi do budowania                |
| generowanie aplikacji jednostronicowych zamiast stron generowanych na serwerze, około 2010 rok   |  każde kliknięcie wymagało przeładowania strony przez co na przykład dane w formularzu znikały                     | po tej zmianie przeglądarka odświeża tylko część strony, a reszta aplikacji reaguje od razu      | dużo kodu JavaScript, stan i nawigację trzeba obsłużyć samemu w przeglądarce               |

**Uzasadnienie:** Moim zdaniem największy wpływ na projektowanie aplikacji CRUD miało przejście na komponenty deklaratywne. Aplikacje CRUD to najczęściej różnego rodzaju listy i formularze, które przy każdej zmianie muszą pokazywać aktulane dane. Dla przykładu w mojej aplikacji po zapisie czynności nie są one ręcznie dopisywane do listy, tylko po dodaniu elementu i przejściu na ekran listy dane są pobierane z bazy i jest ustawiany ich stan, a React sam odświeża widok. Ten sam komponent obsługuje także ładowanie, błąd czy pustą listę.



## T2. Imperatywne i deklaratywne budowanie UI

1. Wyjaśnij różnicę między tymi podejściami, **nie ograniczając się do definicji**.
2. Wymyśl przykład zmiany listy po dodaniu elementu i opisz przebieg w obu podejściach (możesz użyć pseudokodu).
3. Zidentyfikuj **dwie potencjalne trudności** deklaratywnego podejścia.

**Odpowiedź i przykład:**

W podejściu imperatywnym musimy opisać wszystkie kroki, znalezienie elementu, utworzenie nowego, wstawienie go, ukrycie jakiś elementów. W podejściu deklaratywnym opisujemy jak dla konkretnego stanu ma wyglądać. Natomiast framework sam ustala co zmienić na ekranie. Więc w praktyce kod imperatywny musi obsłużyć każde przejście między stanami. 

Imperatywne:
```text
po zapisie:
  wiersz = utworzElement('li')
  wiersz.tekst = 'Spacer, Burek'
  lista.wstawNaPoczatek(wiersz)
  komunikatPustejListy.ukryj()
```

W wersji imperatywnej łatwo zapomnieć o ukryciu komunikatu pustej listy. W deklaratywnej pusta lista znika sama, bo stan ma już jeden element.

Deklaratywne:
```text
formularz po zapisie: router.back()
lista przy wejściu na ekran:
  czynnosci = await pobierzZBazy()
render:
  jeśli czynnosci.length === 0 → <EmptyState />
  w przeciwnym razie → <FlatList data={czynnosci} />
```

Potencjalne trudności deklaratywnego podejścia to między innymi:

Każda zmiana stanu uruchamia komponent od nowa. Przy długiej liście trzeba użyć FlatList , która renderuje tylko widoczne wiersze, a czasami trudne może być ustalić dlaczego komponent renderuje się kolejny raz.

Synchronizacja z tym, co jest poza Reactem, czyli z bazą i nawigacją. Odpowiedź z bazy przychodzi asynchronicznie i może dotrzeć, gdy użytkownik już opuścił ekran. W useFocusQuery dodałem flagę active, żeby spóźniona odpowiedź nie nadpisała stanu.



## T3. Stan, komponenty i przepływ danych

1. Wybierz dwie funkcjonalności z przydzielonego projektu, w których pojawia się stan.
2. Określ, które informacje są tymczasowe, współdzielone między ekranami i trwałe.
3. Zaproponuj podział odpowiedzialności na komponenty / warstwy. Uzasadnij, gdzie powinny znajdować się reguły biznesowe.
4. Opisz sytuację, w której nieprawidłowe zarządzanie stanem powoduje niespójność UI.

| Funkcjonalność | Rodzaj stanu | Kto nim zarządza? | Ryzyko niespójności |
| -------------- | ------------ | ----------------- | ------------------- |
| Dodawanie czynności    | tymczasowy: wartości pól i błędy walidacji, trwały: zapisana czynność  |  ekran formularza (useState), po zapisie serwis i SQLite      |     stary komunikat błędu zostaje po poprawieniu pola albo formularz traci dane po nieudanym zapisie. U nas błąd pola znika przy jego zmianie, a po nieudanym zapisie formularz zostaje otwarty z danymi     |
| Lista czynności i edycja zwierzęcia    | współdzielony: zwierzęta i czynności widać na kilku ekranach, trwały: dane w SQLite  | bazaSQLite, ekrany przekazują sobie tylko id i pobierają dane przy wejściu za pomocą useFocusQuery      | po zmianie imienia zwierzęcia lista czynności pokazałaby stare imię, gdyby trzymała własną kopię. U nas lista pobiera imię z bazy przy każdym wejściu na ekran        |

**Uzasadnienie:**

W mojej aplikacji przygotowałem już podział odpowiedzialności na osobne warstwy i komponenty. src/app zawiera ekrany wyświetlające dane i trzymające stany formularzy. src/hooks pobierają oraz obsługują ładowanie danych, a także komunikaty błędów. src/services pilnują reguł biznesowych oraz repozytoria i konfiguracja SQLite w src/data wykonują zapytania SQL. Przechowywanie reguł biznesowych w ten sposób gwarantuje, że dodawanie i edycja korzystają z tych samych reguł.

Dla przykładu gdyby lista od razu dopisywała nową czynność do swojego stanu, a zapis w bazie się nie udał, użytkownik widziałby rekord, którego nie ma. Po restarcie aplikacji rekord by zniknął. Dlatego lista pokazuje tylko to, co jest w bazie.



## T4. CRUD, walidacja i reguły biznesowe

1. Dla głównej encji własnego projektu opisz po jednym **nietrywialnym** scenariuszu Create, Read, Update i Delete.
2. Zaproponuj **dwie walidacje techniczne** oraz **jedną regułę biznesową**; wyjaśnij różnicę.
3. Zidentyfikuj problem, jaki może wystąpić przy usunięciu rekordu powiązanego z inną encją. Zaproponuj politykę postępowania.

| Operacja | Scenariusz i warunki | Możliwy błąd | Jak powinien zareagować system? |
| -------- | -------------------- | ------------ | ------------------------------- |
| Create   | dodanie czynności z datą, na Androidzie wybór godziny nie ma limitu, więc można wybrać godzinę późniejszą niż obecna         | niepoprawna data lub nieudany zapis do bazy  | walidacja blokuje zapis i pokazuje pod polem błąd, przy błędzie bazy formularz zostaje otwarty z danymi i pokazuje 'Nie udało się zapisać. Spróbuj ponownie.'                     |
| Read     | otwarcie szczegółów czynności po id przekazanym w trasie          | rekord został usunięty albo odczyt z bazy się nie udał  | brak rekordu: 'Nie znaleziono czynności. Mogła zostać usunięta', błąd odczytu: komunikat o błędzie zamiast pustego ekranu                     |
| Update   | zmiana zwierzęcia, daty lub opisu istniejącej czynności          | czynność została w między czasie usunięta albo nowe dane nie przechodzą walidacji  | te same walidacje co przy dodawaniu, nasz serwis przed zapisem sprawdz czy czynność istnieje, a jeśli nie, nie zapisuje i pokazuje komunikat                 |
| Delete   | usunięcie czynności z ekranu szczegółów         | przypadkowe naciśnięcie albo rekord już istniejący  | okno potwierdzenia usunięcia, po usunięciu powrót do listy z aktualnymi danymi z bazy                   |

**Walidacje i reguła biznesowa:**

Walidacje:
1. W formularzu opis ma od 1 do 500 znaków.
2. Rodzaj czynności musi być jedną z wartości listy (np. karmienie, spacer, wizyta u weterynarza), czego dodatkowo pilnuje CHECK w bazie.

Reguła biznesowa: data czynności musi być datą z przyszłości, ponieważ nasz dziennik zapisuje tylko daty z przyszłości.

Walidacja techniczna sprawdza, czy dane mają poprawną postać i mieszczą się w polu, i wyglądałaby podobnie w każdej aplikacji. Reguła biznesowa wynika z karty projektu. Jutrzejsza data jest technicznie poprawna, ale w dzienniku opieki nie ma sensu.

**Polityka usuwania:**

W mojej aplikacji problem dotyczy zwierzęcia. Gdyby dało się usunąć zwierzę, które ma czynności, w bazie zostałyby czynności wskazujące na nieistniejący rekord, a historia opieki zniknęłaby z listy bez ostrzeżenia. Usuwanie skasowałoby tę historię razem ze zwierzęciem. Wybrałem tutaj blokade, gdzie aplikacja nie pozwala usunąć zwierzęcia z przypisanymi czynnościami i pokazuje o tym komunikat. Najpierw musimy usunąć wszystkie czynności przypisane do konkretnego zwierzęcia.



## T5. Trwałość, błędy i jakość rozwiązania

1. Porównaj dwa możliwe sposoby przechowywania danych dla niewielkiej aplikacji CRUD (np. magazyn klucz–wartość i relacyjna baza lokalna). Nie zakładaj, że oba są równie dobre dla wszystkich danych.
2. Zaprojektuj test manualny, który **udowodni trwałość** danych po zamknięciu i ponownym uruchomieniu aplikacji.
3. Opisz zachowanie aplikacji przy nieudanym zapisie oraz przy próbie wprowadzenia danych niepoprawnych.
4. Wskaż, co byłoby trudne do przetestowania, gdyby logika biznesowa znajdowała się wyłącznie w kodzie widoku.

| Kryterium                   | Rozwiązanie A: magazyn klucz-wartość | Rozwiązanie B: lokalna baza SQLite |
| --------------------------- | ---------------------- | ---------------------- |
| Obsługa relacji             | brak, petId zapsisany w JSON pilnuje tylko kod aplikacji          | klucze obce, ON DELETE RESTRICT, łączenie tabel przez JOIN            |
| Złożoność implementacji     | mała: na przykład setItem i getItem z JSON, bez schematu           | większa: schemat, migracje, zapytania SQL i mapowanie kolumn           |
| Aktualizacja i wyszukiwanie | żeby zmienić jeden rekord, trzyba wczytaćcałą listę, zmienićją w pamięci i zapisać całość          | UPDATE jednego wiersza, WHERE, ORDER BY            |
| Ograniczenia                |  dane zapisane jako niezaszyfrowanytekst, bez zapytań i kontroli poprawnosci danych, nadaje sie do ustawien ale nie coraz większej listy rekordów    | więcej kodu do utrzymania, każda zmiana schematu wymaga migracji            |

**Test trwałości (kroki, dane, oczekiwany wynik):**

Dane: zwierzę "Burek", gatunek "pies"; czynność: Spacer, wczorajsza data, godzina 10:00, opis "Spacer w parku".

Wyczyść dane Expo Go (adb shell pm clear host.exp.exponent) i uruchom aplikację. Lista czynności jest pusta.
Dodaj zwierzę i czynność z powyższymi danymi. Czynność pojawia się na liście.
Zamknij aplikację całkowicie, usuwając Expo Go z ostatnich aplikacji.
Uruchom aplikację ponownie i otwórz szczegóły czynności.

Oczekiwany wynik:

Czynność jest na liście, a szczegóły pokazują te same dane (Burek, Spacer, data i godzina, opis). Burek jest na liście zwierząt. Zamknięcie aplikacji czyści pamięć JavaScript, więc dane mogły przyjść tylko z pliku bazy.

**Obsługa błędów i testowalność:**
Przy nieudanym zapisie serwis łapie wyjątek i zwraca błąd do formularza. Formularz zostaje otwarty z wpisanymi danymi i pokazuje ''Nie udało się zapisać. Spróbuj ponownie.'', a lista nie pokazuje rekordu, którego nie ma w bazie. Przy niepoprawnych danych walidacja zatrzymuje zapis, zanim dotrze on do bazy. Komunikat pojawia się pod polem i znika, gdy użytkownik je poprawi. Gdyby coś ominęło walidację, zatrzymają to NOT NULL i CHECK w bazie.

Gdyby logika była tylko w kodzie widoku, każdy test wymagałby wyrenderowania ekranu, atrap nawigacji i bazy oraz klikania pól. Trudno byłoby sprawdzić przypadki zależne od czasu, np. datę minutę po bieżącej godzinie albo dokładnie 01.01.2000. U nas validateActivity(input, now) dostaje now jako parametr, więc w teście podaję stałą datę i sprawdzam wynik w Jest bez emulatora. Serwis dostaje repozytoria z zewnątrz, więc mogę podać atrapę bazy i sprawdzić np. przypadek, gdy wybrane zwierzę nie istnieje.


## Źródła i samodzielność opracowania

Podaj **co najmniej trzy źródła**, w tym **minimum dwa fragmenty oficjalnej dokumentacji** (tytuł, adres, data dostępu). Wskaż, do którego zadania każde źródło zostało wykorzystane (w tym AI, jeśli użyto).

1. websky-studio, "Od jednej strony w CERN-ie do Core Web Vitals", https://websky-studio.pl/strefa-wiedzy/web-design/historia-stron-internetowych/, dostęp 19.11.2026. T1: ewolucja stron internetowych.

2. MDN Web Docs, "SPA (Single-page application)", https://developer.mozilla.org/en-US/docs/Glossary/SPA, dostęp 19.11.2026. T1: zalety i koszty aplikacji jednostronicowych.

3. React, "Choosing the State Structure", https://react.dev/learn/choosing-the-state-structure, dostęp 19.11.2026. T3: unikanie powielonego stanu.

4. Expo, "SQLite", https://docs.expo.dev/versions/latest/sdk/sqlite/, dostęp 19.11.2026. T5: lokalna baza relacyjna.

5. SQLite, "SQLite Foreign Key Support", https://www.sqlite.org/foreignkeys.html, dostęp 19.11.2026. T4 i T5: klucze obce i ON DELETE RESTRICT.

6. Expo, "@react-native-async-storage/async-storage", https://docs.expo.dev/versions/latest/sdk/async-storage/, dostęp 19.11.2026. T5: magazyn klucz-wartość.


**Które stwierdzenie z materiałów źródłowych zweryfikowano w innym źródle i dlaczego?**

Z dokumentacji Expo wynika, że expo-sqlite daje dostęp do bazy przez API SQLite, więc zakładałem, że klucze obce zadeklarowane w CREATE TABLE zadziałają od razu. W dokumentacji SQLite sprawdziłem, że są one domyślnie wyłączone i trzeba je włączyć dla każdego połączenia poleceniem PRAGMA foreign_keys = ON. Sprawdziłem to, bo od tego zależy blokada usuwania zwierzęcia. Bez tego polecenia ON DELETE RESTRICT niczego by nie blokował, dlatego aplikacja wykonuje je przy każdym otwarciu bazy.
