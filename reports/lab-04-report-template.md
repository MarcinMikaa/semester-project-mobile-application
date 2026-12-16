# Laboratorium 4 – Sprawozdanie projektowe

**Przedmiot:** Budowa aplikacji mobilnych z użyciem technologii frontendowych  
**Student / identyfikator:** [uzupełnij]  
**Projekt biznesowy:** MOB-[XXX] — [nazwa]  
**Framework:** [React Native / Flutter / NativeScript]  
**Data zajęć:** [RRRR-MM-DD]  
**Repozytorium:** [odnośnik]  
**Commit / tag odpowiadający oddaniu:** [hash / tag]

> Wypełnij na podstawie własnych działań. Odpowiedzi powinny zawierać dowody (pliki, commity, PR, wyniki uruchomienia), nie same deklaracje.

## Zasady opracowania

1. Odpowiedz samodzielnie, korzystając z materiałów udostępnionych na Moodle oraz dodatkowych źródeł technicznych (np. oficjalnej dokumentacji).
2. Nie ograniczaj odpowiedzi do definicji. Wyjaśniaj własnymi słowami, uzasadniaj wnioski i podawaj przykłady.
3. W zadaniach odnoszących się do projektu użyj **własnego, przydzielonego tematu aplikacji**.
4. Podaj źródła wykorzystane do opracowania odpowiedzi. Sam link bez wskazania, do czego został wykorzystany, nie wystarcza

## T1. Audyt jakości i plan testów

1. Wskaż minimum trzy krytyczne funkcje lub reguły biznesowe projektu.
2. Zidentyfikuj co najmniej trzy potencjalne defekty i określ ich skutki.
3. Przygotuj plan testów obejmujący CRUD, walidację i co najmniej jedną regułę indywidualną.

| ID      | Funkcja / ryzyko | Rodzaj testu | Warunki / dane | Oczekiwany rezultat | Priorytet |
| ------- | ---------------- | ------------ | -------------- | ------------------- | --------- |
| TEST-01 | [UZUPEŁNIJ]      |              |                |                     |           |
| TEST-02 | [UZUPEŁNIJ]      |              |                |                     |           |
| TEST-03 | [UZUPEŁNIJ]      |              |                |                     |           |
| TEST-04 | [UZUPEŁNIJ]      |              |                |                     |           |
| TEST-05 | [UZUPEŁNIJ]      |              |                |                     |           |

**Uzasadnienie wyboru testów:** [UZUPEŁNIJ]

## T2. Testy automatyczne

1. Zaimplementuj **co najmniej pięć** sensownych testów automatycznych. Powinny obejmować walidację i operacje CRUD (bezpośrednio lub przez logikę biznesową), w tym przynajmniej jedną regułę indywidualną.
2. Testy muszą zawierać rzeczywiste asercje, być powtarzalne i możliwe do uruchomienia poleceniem z dokumentacji.
3. Przedstaw dowód uruchomienia testów lokalnie i opisz jeden przypadek, w którym test pomógł wykryć błąd; jeśli żaden błąd nie wystąpił, opisz celowo wprowadzoną, a następnie cofniętą zmianę, którą test powinien wykryć.

**Polecenie uruchomienia testów:** `[UZUPEŁNIJ]`

| Test | Ścieżka do pliku / nazwa | Sprawdzana reguła | Wynik |
| ---- | ------------------------ | ----------------- | ----- |
| 1    | [UZUPEŁNIJ]              |                   |       |
| 2    | [UZUPEŁNIJ]              |                   |       |
| 3    | [UZUPEŁNIJ]              |                   |       |
| 4    | [UZUPEŁNIJ]              |                   |       |
| 5    | [UZUPEŁNIJ]              |                   |       |

**Dowód wykonania (log lub zrzut w repozytorium):** [UZUPEŁNIJ]

**Wykryty / symulowany defekt i poprawka:** [UZUPEŁNIJ]

## T3. Continuous Integration

1. Dodaj workflow GitHub Actions w `.github/workflows/`, uruchamiany dla `push` i `pull_request`.
2. Workflow powinien instalować zależności, wykonywać dostępne kontrole statyczne i uruchamiać testy automatyczne.
3. Pokaż poprawne wykonanie workflow. Zademonstruj również niepowodzenie pipeline po celowo błędnej zmianie, a następnie przywrócenie stanu poprawnego.

**Ścieżka workflow:** [UZUPEŁNIJ]

**Link do poprawnego uruchomienia:** [UZUPEŁNIJ]

**Link do nieudanego uruchomienia:** [UZUPEŁNIJ]

**Opis diagnostyki i naprawy:** [UZUPEŁNIJ]

**Ograniczenia środowiska / runnera (jeśli występują):** [UZUPEŁNIJ]

## T4. Bezpieczeństwo, prywatność i dostępność

1. Zidentyfikuj dane przechowywane przez aplikację i uzasadnij ich niezbędność.
2. Sprawdź, czy repozytorium nie zawiera sekretów, danych osobowych, plików tymczasowych ani niepotrzebnych uprawnień.
3. Przeprowadź minimum trzy kontrole dostępności (np. etykiety, rozmiar tekstu, kontrast, komunikaty błędów, potwierdzenie usunięcia).
4. Wprowadź co najmniej jedną konkretną poprawkę wynikającą z audytu.

| Obszar                | Stan przed kontrolą | Wykryte ryzyko | Zmiana / uzasadnienie | Dowód |
| --------------------- | ------------------- | -------------- | --------------------- | ----- |
| Dane i prywatność     | [UZUPEŁNIJ]         |                |                       |       |
| Sekrety / uprawnienia | [UZUPEŁNIJ]         |                |                       |       |
| Dostępność 1          | [UZUPEŁNIJ]         |                |                       |       |
| Dostępność 2          | [UZUPEŁNIJ]         |                |                       |       |
| Dostępność 3          | [UZUPEŁNIJ]         |                |                       |       |

## T5. Podsumowanie i demonstracja

1. Podaj commit lub Pull Request zawierający zmiany z laboratorium.
2. Wskaż jedną decyzję techniczną, którą zmieniłbyś po przeprowadzonym audycie, i uzasadnij ją.
3. Przygotuj demonstrację: test lokalny → workflow CI → poprawka jakościowa w aplikacji.

**Commit / PR:** [UZUPEŁNIJ]

**Wnioski:** [UZUPEŁNIJ]

## Lista kontrolna przed oddaniem

- [ ] Minimum 5 sensownych testów automatycznych, z asercjami.
- [ ] Testy obejmują walidację, CRUD i indywidualną regułę biznesową.
- [ ] Testy uruchamiają się lokalnie.
- [ ] CI uruchamia się dla `push` i `pull_request`.
- [ ] Udokumentowano poprawny i niepoprawny przebieg CI.
- [ ] Wykonano audyt prywatności, bezpieczeństwa i dostępności.
- [ ] Wprowadzono przynajmniej jedną poprawkę jakościową.
- [ ] W repozytorium są dowody wykonania i odnośniki do zmian.
- [ ] Sprawozdanie zapisano jako `reports/lab-04.md`.

## Użycie narzędzi AI (jeżeli dotyczy)

**Narzędzie i zakres wsparcia:** [np. wyjaśnienie błędu konfiguracji / propozycja porównania]  
**Jak zweryfikowano wynik:** [dokumentacja, uruchomienie, test]  
**Elementy wykonane samodzielnie:** [opis]

**Warunki formalne:** sprawozdanie w Markdown, czytelne odnośniki do działającego kodu i diagramów, zrzuty ekranu renderujące się w repozytorium, identyfikacja autora i projektu. Oceniana jest zarówno implementacja, jak i zdolność wyjaśnienia własnych decyzji. Brak dowodów wykonania może ograniczyć liczbę punktów.
