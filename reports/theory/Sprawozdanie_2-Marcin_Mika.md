# Laboratorium 2 - sprawozdanie teoretyczne

**Imię i nazwisko:**  Marcin Mika
**Grupa:**  41_Inf_FD_ST_7
**Data:**  05.11.2026

## Zasady opracowania

1. Odpowiedz samodzielnie, korzystając z materiałów udostępnionych na Moodle oraz dodatkowych źródeł technicznych (np. oficjalnej dokumentacji).
2. Nie ograniczaj odpowiedzi do definicji. Wyjaśniaj własnymi słowami, uzasadniaj wnioski i podawaj przykłady.
3. W zadaniach odnoszących się do projektu użyj **własnego, przydzielonego tematu aplikacji**.
4. Podaj źródła wykorzystane do opracowania odpowiedzi. Sam link bez wskazania, do czego został wykorzystany, nie wystarcza.

## T1. Podejścia do tworzenia aplikacji mobilnych

**Polecenie:** Zbadaj cztery podejścia: natywne, wieloplatformowe, hybrydowe (WebView) i PWA.

**A.** Uzupełnij tabelę. Zwróć uwagę, że "wieloplatformowe" i "hybrydowe" nie muszą oznaczać tego samego.

| Kryterium                    | Natywne                                                            | Wieloplatformowe                                                                                                 | Hybrydowe (WebView)                                                        | PWA                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Sposób tworzenia interfejsu  | osobny kod dla każdej platformy w jej języku                       | jeden wspólny kod, gdzie React Native zamienia kod na osobne komponenty, natomiast Flutter rysuje własne widżety | strona HTML/CSS/JS wyświetlana poprzez WebView wewnątrz natywnej aplikacji | strona HTML/CSS/JS w przeglądarace, działająca w osobnym oknie po instalacji                        |
| Dostęp do funkcji urządzenia | pełny dostęp przez API urządzeia                                   | przez gotowe moduły np. w expo 'expo-camera' lub własne moduły                                                   | przez pluginy, które łączą strone z aplikacją natywną                      | tylko przez API przeglądarki, w związku z tym dostęp do urządzeia zależy od możliwości przeglądarki |
| Dystrybucja aplikacji        | Google Play / App Store                                            | Google Play / App Store                                                                                          | Google Play / App Store                                                    | strona internetowa, instalacja z przeglądarki nie wymagające osobnego sklepu                        |
| Typowe ograniczenie          | osobny kod obu aplikacji, co skutkuje wyższymi kosztami utrzymania | Wymagane aktualizowanie wersji SDK oraz często zależne od frameworka i bibliotek                                 | wygląda jak strona internetowa, a nie do końca jak aplikacja natywna       | niejednolity dostęp do funkcji urządzenia, przeglądarka może stracić dane                           |
| Przykładowa technologia      | Swift + SwiftUI                                                    | React Native, Native Script, Flutter                                                                             | Iconic + Capacitor                                                         | aplikacja webowa z Service Workerem i Manifestem                                                    |

**B.** Wybierz dwa podejścia do aplikacji wymagającej działania bez internetu i dostępu do aparatu. Porównaj je, wskazując założenia i ryzyka.

**Odpowiedź:**

Dla aplikacji wymagającej działania bez internetu oraz dostępu do aparatu wybieram do porównania: React Native + Expo oraz PWA:

React Native + Expo:
    Założenia: Kod aplikacji oraz dane znajdują się na urządzeniu w lokalnej bazie danych opartej o SQLite, więc aplikacja może działać offline od pierwszego uruchomienia. Dodatkowo aparat jest dostępny przez moduł 'expo-camera', po zatwierdzeinnu uprawnień.

    Ryzyka: Dystrybucja przez sklepy, konieczność aktualizacji SDK, zależność od jakości modułów.

PWA:
  Założenia: Service Worker zapisuje pliki aplikacji w pamięci podręcznej, natomiast dane trafiają do przeglądarki. Aparat jest dostępny przez API przeglądarki. Zaletą jest brak sklepu i natychmiastowe aktualizacje.

  Ryzyka: Tryb offline działa dopiero po pierwszym otwarciu aplikacji z internetem. Przeglądarka przy braku miejsca może usunąć dane strony, chyba że uzyska ona trwałe przechowywanie. Dostęp do aparatu i innych funkcji zależy od przeglądarki.

**C.** Wskaż źródła, na podstawie których dokonałeś porównania.

## T2. Architektura i podział odpowiedzialności

**Polecenie:** Wyjaśnij, dlaczego oddzielenie interfejsu, logiki aplikacji i dostępu do danych jest przydatne w projekcie CRUD.

**A.** Opisz własnymi słowami odpowiedzialność trzech wymienionych obszarów. Podaj po jednym przykładzie operacji, która powinna należeć do każdego z nich.

**Odpowiedź:**

Interfejs Wyświetla dane, zbiera dane od użytkownika i pokazuje komunikaty. Nie wie, jak dane są zapisywane ani jakie są reguły. Na przykład ekran formularza czynności pokazuje pola, po kliknięciu "Zapisz" przekazuje dane dalej i wyświetla błąd przy polu.
  
Logika aplikacji Zawiera reguły biznesowe i obliczenia, niezależne od ekranu i bazy. Na przykład sprawdzenie, ze czynność musi mieć rodzaj i datę oraz obliczenie liczby czynności zwierzęcia w danym tygodniu.

Dostęp do danych** Odczytuje i zapisuje dane w bazie SQLite, buduje zapytania i zamienia wiersze na obiekty. Na przykład, zapis nowej czynności poleceniem INSERT z parametrami albo pobranie czynności z filtrem po zwierzęciu i rodzaju.

Taki podział pozwala testować reguły bez uruchamiania ekranu i bazy, zmieniać sposób przechowywania danych bez ruszania interfejsu oraz używać tych samych reguł na wielu ekranach.


**B.** Rozważ sytuację: ekran formularza bezpośrednio zapisuje dane do bazy, sprawdza reguły biznesowe i wyświetla komunikaty. Zidentyfikuj **dwa konkretne problemy** takiego rozwiązania i zaproponuj zmianę.

**Odpowiedź:**

- **Problem 1:** reguł nie da się przetestować osobno. Aby sprawdzić regułę "czynność musi mieć rodzaj i datę", trzeba wyrenderować cały ekran i mieć dostęp do natywnej bazy. Automatyczne testy uruchamiane w GitHub Actions bez emulatora stają się wtedy trudne albo niemożliwe.

- **Problem 2:** reguły się powtarzają i rozjeżdżają. Te same sprawdzenia są potrzebne przy dodawaniu i przy edycji, a blokada usunięcia zwierzęcia z czynnościami jest potrzebna na kilku ekranach. Skopiowany kod łatwo zmienić w jednym miejscu i zapomnieć o drugim, a każda zmiana bazy wymaga poprawiania wielu ekranów.

- **Rozwiązanie** w moim projekcie: ekran wywołuje tylko serwis, activityService.create(data). Serwis sprawdza reguły, zapisuje dane przez repozytorium i zwraca wynik: sukces albo listę błędów. Ekran jedynie wyświetla ten wynik.

**C.** Naszkicuj przepływ danych podczas dodawania rekordu w Twojej aplikacji (diagram Mermaid albo opis kolejnych kroków). Nazwij odpowiedzialne komponenty.

**Diagram / opis:**

1. Użytkownik wypełnia pola na ekranie formualrza czynności i kilka Zapisz.
2. Ekran formualrza przekazuje dane do servicu activityService.
3. Serwis wywołuje wywołuje funkcje weryfikującą, czy podano rodzaj oraz date i sprawdza czy data mieści się w dozwolonym zakresie.
4. Gdy dane nie są poprawne, serwis zwraca liste błędów, a na ekranie wyświetlany jest odpowiedni komuiakt, a dane do bazy finalnie nie trafiają.
5. Jeśli dane się zgadzają, serwis przekazuje dane do repo.
6. Repozytorium zapisuje rekord w bazie zapytaniem INSERT z odpowiednimi parametrami.
7. Repo zwraca zapisany rekord, a ekran daje użytkownikowi informacje o udanej akcji.
8. Ekran pokazuje komunikat i wraca do listy aktualnych czynności pobranych z bazy.


## T3. Model danych i reguły biznesowe

**Polecenie:** Zaprojektuj model danych na podstawie **własnych wymagań biznesowych**.

**A.** Wskaż co najmniej dwie encje, ich atrybuty (z typami danych) oraz relację. Zaznacz identyfikatory i pola wymagane.

| Encja               | Atrybut     | Typ                                                                               | Wymagane?           | Uzasadnienie                                                           |
| ------------------- | ----------- | --------------------------------------------------------------------------------- | ------------------- | ---------------------------------------------------------------------- |
| pet                 | id          | UUID zapisany jako tekst                                                          | tak                 | lokalny UUID wymagany przez kartę                                      |
|                     | name        | tekst, 1–50 znaków                                                                | tak                 | puste nazwy są niedozwolone                                            |
|                     | species     | tekst, 1–50 znaków                                                                | tak                 | w karcie pole nie jest oznaczone jako opcjonalne                       |
| pet activity | id          | UUID zapisany jako tekst                                                          | tak | lokalny UUID wymagany przez kartę                                      |
|                     | idPet       | UUID, klucz obcy wskazujący Zwierzę.id                                            | tak                 | czynność musi wskazywać istniejące zwierzę                             |
|                     | kind        | wartość z listy: karmienie, spacer, wizyta u weterynarza, leki, pielęgnacja, inne | tak                 | czynność musi mieć rodzaj                                              |
|                     | date        | data i godzina zapisywana jako tekst w formacie ISO 8601 w czasie UTC             | tak                 | czynność musi mieć datę; zapis w UTC zapewnia spójność stref czasowych |
|                     | description | tekst, 1–500 znaków                                                               | tak                 | w karcie pole nie jest oznaczone jako opcjonalne                       |

**B.** Przedstaw diagram relacji encji (np. Mermaid `erDiagram`) albo własny czytelny schemat.

**Diagram:**

```mermaid
sequenceDiagram
  actor U as Użytkownik
  participant F as Ekran formularza
  participant S as activityService
  participant V as validateActivity
  participant R as activityRepository
  participant DB as SQLite
  U->>F: wypełnia pola i klika "Zapisz"
  F->>S: create(dane)
  S->>V: sprawdź reguły BR-01, BR-03
  V-->>S: błędy albo OK
  alt dane niepoprawne
    S-->>F: lista błędów
    F-->>U: komunikaty przy polach
  else dane poprawne
    S->>R: insert(czynność)
    R->>DB: INSERT z parametrami (klucz obcy sprawdza zwierzę)
    DB-->>R: OK
    R-->>S: zapisany rekord
    S-->>F: sukces
    F-->>U: komunikat "Zapisano" i powrót do listy
  end
```

**C.** Opisz **dwie reguły biznesowe** specyficzne dla Twojego projektu. Dla każdej podaj przypadek poprawny i niepoprawny.

**Odpowiedź:**

Reguła 1: czynność musi mieć rodzaj i datę.
Przypadek poprawny: rodzaj "spacer", data 04.11.2026, godz. 18:00. Rekord zostaje zapisany.
Przypadek niepoprawny: rodzaj nie został wybrany. Zapis jest zablokowany, a aplikacja pokazuje komunikat "Wybierz rodzaj czynności".

Reguła 2: nie można usunąć zwierzęcia, które ma czynności.
Przypadek poprawny: usunięcie zwierzęcia "Mruczek", które nie ma żadnych czynności. Zwierzę zostaje usunięte.
Przypadek niepoprawny: próba usunięcia zwierzęcia "Burek", które ma trzy czynności. Operacja jest zablokowana z komunikatem "Nie można usunąć - Burek ma 3 czynności".>

## T4. Nawigacja i zarządzanie stanem

**Polecenie:** Zaplanuj sposób przechodzenia między ekranami oraz przepływ informacji w aplikacji.

**A.** Zidentyfikuj co najmniej trzy ekrany własnej aplikacji. Dla każdego określ jego cel, dane wejściowe i możliwe akcje użytkownika.

| Ekran                         | Cel                                                 | Dane wejściowe                                                   | Akcje użytkownika                                                                                                                         |
| ----------------------------- | --------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Ekran dodawania nowego pupila | Umożliwienie dodania nowego pupila                  | Imie pupila, Data urodzenia, Zdjęcie                             | Wypełnienie formularza, wgranie zdjęcia, zapis danych                                                                                     |
| Ekran dodawania wydarzeń      | Umożliwienie dodawania nowych wydarzeń do dziennika | Data, Osoba odpowiedzialna za wydarzenie, opcjonalna Lokalizacja | Wybór osoby odpowiedzilanej za wydarzenie, np. konkretny członek rodziny, Konkretnej daty i godziny i Lokalizacji np. Weterynarz Jaworzno |
| Ekran podsumowania            | Szybki podgląd danych w dzienniku                   | Wartości dla filtrów i sortowania                                | Podgląd wszystkich dodanych przez nas wydarzeń w liście, Przypomnienie u góry z pierwszym zbliżającym się terminem                        |

**B.** Wyjaśnij różnicę między stanem lokalnym formularza a danymi utrwalonymi. Opisz, co powinno się wydarzyć po zapisaniu nowego rekordu i powrocie do listy.

**Odpowiedź:**

Stanem lokalnym formularza są np. wartości pól w trakcie edycji, czy też każdego rodzaju formualrzu, przechowywane w komponencie. Istnieją tylko, dopóki ekran jest otwarty, i mogą być niepoprawne, np. pusty rodzaj.

Dane utrwalone to elementy zapisane w bazie po poprawnej walidacji. Przetrwają zamknięcie aplikacji i są jedynym źródłem prawdy.

Po zapisaniu nowego rekordu:

1. Serwis zapisuje dane do bazy.
2. Formularz pokazuje komunikat o sukcesie i wraca do listy.
3. Lista, gdy znów staje się aktywnym ekranem, ponownie pobiera dane z bazy. Nowy rekord jest więc widoczny i zgodny z aktualnym filtrem i sortowaniem.

**C.** Wskaż jeden problem wynikający z niespójności stanu między ekranami i zaproponuj sposób jego uniknięcia.

**Odpowiedź:**

Problem: lista pobiera dane tylko przy pierwszym wyświetleniu. Po edycji czynności i powrocie lista pokazuje stare wartości, a usunięta czynność nadal na niej widnieje.

Rozwiązanie w moim projekcie:
– jedno źródło prawdy, czyli baza dostępna przez repozytorium,
– lista odświeża dane przy każdym powrocie na ekran,
– między ekranami przekazuję tylko identyfikator rekordu, a nie cały obiekt, więc ekran szczegółów zawsze wczytuje aktualne dane.

## T5. Trwałość danych, walidacja i błędy

**Polecenie:** Zbadaj konsekwencje wyboru mechanizmu przechowywania danych i zaplanuj obsługę sytuacji niepoprawnych.

**A.** Porównaj przechowywanie danych wyłącznie w pamięci aplikacji z lokalną trwałą bazą danych. Kiedy dane zostaną utracone? Które podejście spełnia wymagania Twojego projektu?

**Odpowiedź:**

Dane przechowywane tylko w pamięci aplikacji znikają, gdy użytkownik zamknie aplikację. Takie rozwiązanie jest proste, ale nie spełnia wymagań projektu. Karta wymaga zachowania danych po ponownym uruchomieniu, a wymagania wspólne wprost odrzucają operacje oparte wyłącznie na pamięci operacyjnej.

Lokalna baza na SQLite zapisuje dane w pliku na urządzeniu. Dane przetrwają restart, a znikną dopiero po odinstalowaniu aplikacji lub wyczyszczeniu jej danych. Dodatkowo klucze obce wymuszają blokadę usunięcia zwierzęcia z czynnościami na poziomie bazy. SQLite domyślnie nie sprawdza kluczy obcych, dlatego włączam je.

Mój projekt opiera się na lokalnej bazie SQLite opratej na expo-sqlite.

**B.** Wskaż trzy przypadki walidacji wynikające z wymagań Twojej aplikacji. Dla każdego określ warunek oraz komunikat dla użytkownika.

| Pole / operacja | Warunek poprawności                           | Przykład błędnych danych | Komunikat                       |
| --------------- | --------------------------------------------- | ------------------------ | ------------------------------- |
| Czynność        | wybrana jedna wartośc z listy                 | Pole niewybrane          | Wybierz rodzaj czynności        |
| Czynność        | poprawna data, nie z przyszłości              | 01.01.2027               | Data nie może być z przyszłości |
| Zwierzę         | długość od 1 do 50 znaków po usunięciu spacji | same spacje              | Podaj imię zwierzęcia           |


**C.** Opisz zachowanie aplikacji w dwóch sytuacjach: (1) lista nie zawiera rekordów; (2) zapis danych kończy się błędem. Wyjaśnij, co użytkownik powinien zobaczyć i dlaczego.

**Odpowiedź:**

Sytuacja 1: lista nie zawiera rekordów.
Zamiast pustego ekranu aplikacja pokazuje komunikat "Nie masz jeszcze żadnych czynności" i przycisk "Dodaj czynność". Gdy lista jest pusta z powodu filtrów lub wyszukiwania, aplikacja pokazuje "Brak wyników dla wybranych filtrów" i przycisk "Wyczyść filtry". Dzięki temu użytkownik wie, że aplikacja działa, rozumie przyczynę braku danych i wie, co zrobić dalej.

Sytuacja 2: zapis danych kończy się błędem.
Formularz zostaje otwarty z wpisanymi danymi, pojawia się komunikat "Nie udało się zapisać. Spróbuj ponownie.", a przycisk zapisu znów jest aktywny. Aplikacja nie pokazuje sukcesu i nie wraca do listy. Szczegóły techniczne trafiają do logów, a nie do użytkownika. Użytkownik musi wiedzieć, że dane nie zostały zapisane, i móc ponowić próbę bez ponownego wpisywania wszystkiego.
## Wnioski końcowe

1. Która decyzja architektoniczna w Twoim projekcie jest obecnie najważniejsza i dlaczego?
2. Jaką kwestię musisz jeszcze zweryfikować przed dalszą implementacją?

**Wnioski:**

Najważniejszą decyzją architektoniczną w moim projekcie jest oddzielenie logiki biznesowej i dostępu do danych od ekranów. Dzięki temu reguły są testowane automatycznie bez emulatora, a wszystkie ekrany korzystają z jednego źródła prawdy.

Przed dalszą implementacją potwierdzam z prowadzącym, czy pole "opis" jest wymagane, bo w karcie nie jest oznaczone jako opcjonalne. Ustalam też jednoznaczną definicję tygodnia do podsumowania: od poniedziałku do niedzieli w czasie lokalnym.

## Bibliografia / wykorzystane źródła

Dla każdego źródła podaj tytuł, adres lub identyfikator, datę dostępu (dla źródeł internetowych) oraz zadanie, w którym je wykorzystano.

1. MDN Web Docs, , https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps
Wykorzystanie: T1 - działanie PWA bez internetu (Service Worker), instalacja, zależność funkcji od przeglądarki.

2. MDN Web Docs,  https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
Wykorzystanie: T1B - ryzyko usunięcia danych PWA przy braku miejsca.

3. Apache Cordova,  https://cordova.apache.org/docs/en/latest/guide/overview/
Wykorzystanie: T1 - aplikacja hybrydowa jako strona w WebView, pluginy, dystrybucja przez sklepy.

4. React Native, , https://reactnative.dev/docs/intro-react-native-components
Wykorzystanie: T1 - podejście wieloplatformowe z natywnymi widokami.

5. Flutter, , https://docs.flutter.dev/resources/architectural-overview
Wykorzystanie: T1 - własny silnik renderowania.

6. Expo, , https://docs.expo.dev/versions/latest/sdk/camera/
Wykorzystanie: T1B - dostęp do aparatu i wymagane uprawnienia.

7. Android Developers, , https://developer.android.com/topic/architecture
Wykorzystanie: T2 i T4 - podział na warstwy, rozdzielenie odpowiedzialności, jedno źródło prawdy.

8. SQLite, , https://www.sqlite.org/foreignkeys.html
Wykorzystanie: T3 i T5 - klucze obce domyślnie wyłączone, blokada usuwania ON DELETE RESTRICT.

9. Expo,  https://docs.expo.dev/versions/latest/sdk/sqlite/
Wykorzystanie: T3 i T5 - lokalna baza danych w aplikacji.

10. Expo Router,  https://docs.expo.dev/router/reference/hooks/
Wykorzystanie: T4 - useFocusEffect, odświeżanie danych po powrocie na ekran.

11. Karta biznesowa oraz wspólne wymagania projektu
Wykorzystanie: T3–T5 - encje, reguły biznesowe, wymaganie trwałości danych.

Ocena uwzględnia poprawność merytoryczną, kompletność, uzasadnienie decyzji, odniesienie do własnego projektu oraz jakość dokumentacji. Samo przepisanie definicji bez analizy nie jest wystarczające.
