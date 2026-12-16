# Laboratorium 4 – Sprawozdanie teoretyczne

**Imię i nazwisko:** Marcin Mika  
**Grupa:** 41_Inf_FD_ST_7  
**Data:** 03.12.2026 r.

## T1. Strategie testowania

1. Wyjaśnij różnicę między testem jednostkowym, integracyjnym i testem interfejsu, posługując się **trzema różnymi przykładami** z własnego projektu.
2. Wybierz dwie reguły biznesowe ze swojej specyfikacji. Dla każdej zaproponuj test pozytywny, negatywny i brzegowy; określ oczekiwany rezultat.
3. Które zachowanie Twojej aplikacji byłoby najtrudniejsze do automatycznego przetestowania i dlaczego?

| Reguła / funkcja | Poziom testu | Dane wejściowe i warunki | Oczekiwany wynik | Uzasadnienie |
| ---------------- | ------------ | ------------------------ | ---------------- | ------------ |
| Data nie z przyszłości, pozytywny | jednostkowy | validateActivity, now = 18.11.2026 12:00, data 11:00 tego dnia | brak błędów | now podaję w teście, więc wynik nie zależy od zegara |
| Data nie z przyszłości, negatywny | jednostkowy | now = 18.11.2026 12:00, data 19.11.2026 | "Data nie może być z przyszłości." | sprawdza samą regułę |
| Data nie z przyszłości, brzegowy | jednostkowy | data równa now (12:00) i 12:01; 01.01.2000 00:00 i 31.12.1999 23:59 | 12:00 i 01.01.2000 przechodzą, 12:01 i 31.12.1999 dają błąd | błędy często siedzą na granicy, np. > zamiast >= |
| Blokada usuwania zwierzęcia, pozytywny | integracyjny | serwis i repozytoria na SQLite w pamięci, zwierzę bez czynności | zwierzę usunięte | reguła działa na styku serwisu i bazy |
| Blokada usuwania zwierzęcia, negatywny | integracyjny | zwierzę z jedną czynnością | usunięcie odrzucone, komunikat, dane zostają w bazie | sprawdza też PRAGMA foreign_keys = ON |
| Blokada usuwania zwierzęcia, brzegowy | integracyjny | zwierzę, którego jedyną czynność właśnie usunięto | usunięcie się udaje | liczba czynności spada dokładnie do 0 |
| Formularz czynności | interfejsu | React Native Testing Library, atrapa useServices, puste pola, "Zapisz" | widać "Wybierz rodzaj czynności.", ekran nie wraca do listy | sprawdza to, co widzi użytkownik, bez emulatora |

**Odpowiedź i źródła:**

Test jednostkowy sprawdza jedną funkcję bez zależności, u mnie validateActivity. Test integracyjny sprawdza razem serwis, repozytoria i bazę. Expo-sqlite nie działa w Node, więc w teście podstawiam adapter na node:sqlite z tymi samymi metodami. Test interfejsu renderuje ekran, naciska przyciski i sprawdza komunikaty. Dokumentacja React Native opisuje testy jednostkowe, integracyjne, komponentów i end-to-end, a jako pierwszy krok podaje analizę statyczną. Expo zaleca preset jest-expo, który zastępuje atrapami natywne części Expo SDK.

Najtrudniej zautomatyzować wybór daty i godziny. Na Androidzie DateTimePickerAndroid.open otwiera systemowe okno poza Reactem, więc w teście komponentu mogę je tylko zastąpić atrapą. Prawdziwe okno sprawdzę ręcznie albo testem end-to-end na emulatorze.

Źródła: [1], [2].

## T2. Automatyzacja jakości i CI/CD

1. Porównaj CI, Continuous Delivery i Continuous Deployment. Wskaż, które z tych podejść jest uzasadnione dla Twojego projektu semestralnego.
2. Zaprojektuj pipeline od przesłania Pull Requesta do informacji zwrotnej o jakości kodu. Zapisz etapy i warunki niepowodzenia.
3. Przeanalizuj dwa możliwe problemy z uruchamianiem testów w CI, które nie występują lokalnie. Zaproponuj sposób diagnozy.

**Schemat procesu (tekst lub diagram Mermaid):**

```mermaid
flowchart TD
  A["Nowy PR lub commit w PR"] --> B["GitHub Actions: checkout, Node, npm ci"]
  B --> C["npx tsc --noEmit"]
  C --> D["npm run lint"]
  D --> E["npx jest --ci"]
  E --> F["Zielony status w PR, można scalić"]
  B -. błąd .-> X["Czerwony status w PR, merge zablokowany"]
  C -. błąd .-> X
  D -. błąd .-> X
  E -. błąd .-> X
```

Pipeline zatrzymuje się w czterech przypadkach:

- niezgodny package-lock.json;
- błąd typów;
- błąd lintera;
- nieudany test.

Ochrona gałęzi main blokuje wtedy scalenie.

**Analiza i źródła:**

CI automatycznie buduje i testuje każdą zmianę. Continuous Delivery pozwala wydać ją jednym kliknięciem, a Continuous Deployment wydaje ją bez udziału człowieka. Mnie wystarcza CI z wynikami testów w pull requeście, bo aplikacja nie ma użytkowników, a laboratoria zamykam tagiem.

Dwa problemy, które wystąpią tylko w CI:

- Wielkość liter w nazwach plików: Windows jej nie rozróżnia, a Linux tak. Przyczynę widać w logu Actions i w wyniku git ls-files.
- Strefa czasowa: runner działa w UTC. Diagnozuję to, uruchamiając lokalnie $env:TZ="UTC"; npx jest.

Źródła: [3], [4].

## T3. Bezpieczeństwo i prywatność

1. Zidentyfikuj minimum trzy rodzaje danych przetwarzanych przez Twoją aplikację. Określ, czy są niezbędne i jakie zagrożenia wiążą się z ich przechowywaniem.
2. Przedstaw dwa realistyczne scenariusze nadużycia lub utraty danych oraz zaproponuj środki ograniczające ryzyko.
3. Wyjaśnij, dlaczego lokalne przechowywanie danych nie jest równoznaczne z ich pełnym bezpieczeństwem.

| Dane / zasób | Cel przetwarzania | Zagrożenie | Ograniczenie ryzyka |
| ------------ | ----------------- | ---------- | ------------------- |
| Imię i gatunek zwierzęcia | rozróżnienie zwierząt; niezbędne | niskie, ale razem z opisami mogą pomóc rozpoznać właściciela | dwa krótkie pola, bez zdjęć i danych właściciela |
| Opisy czynności | notatka, np. dawka leku; niezbędne | można wpisać dane osobowe, a plik bazy nie jest szyfrowany | limit 500 znaków, podpowiedź w polu, opisy nie trafiają do logów |
| Daty i rodzaje czynności | historia opieki i podsumowanie tygodnia; niezbędne | stałe godziny spacerów pokazują, kiedy nikogo nie ma w domu | dane zostają na telefonie, brak sieci i analityki |
| Plik bazy petcare.db | trwałe przechowywanie danych | utrata po wyczyszczeniu aplikacji lub zgubieniu telefonu; odczyt z telefonu z rootem | migracje w transakcji, potwierdzenie przed usunięciem, decyzja o android.allowBackup |

**Wnioski i źródła:**

Dwa scenariusze:

- Odblokowany telefon w cudzych rękach: ktoś przegląda historię. Ochrona: blokada ekranu systemu, aplikacja nie zbiera danych właściciela.
- Utrata danych: dane giną po wyczyszczeniu aplikacji albo nieudanej migracji. Ochrona: migracje w transakcji i eksport do pliku.

Lokalnie nie ma serwera do włamania, ale plik bazy nie jest szyfrowany i nie ma drugiej kopii. Na telefonie z rootem da się go odczytać.

Źródło: [5].

## T4. Dostępność i odpowiedzialne projektowanie

1. Wybierz trzy problemy dostępności możliwe w Twojej aplikacji. Opisz, jak można je wykryć i naprawić.
2. Zaproponuj sposób zabezpieczenia użytkownika przed nieodwracalną operacją usuwania danych, uzasadniając decyzję.
3. Podaj przykład nieetycznego wzorca projektowego, którego należy unikać w Twoim przypadku biznesowym.

**Analiza i źródła:**

Trzy problemy dostępności:

- Czytnik ekranu: TalkBack może czytać kartę listy jako osobne teksty. Sprawdzam to z włączonym TalkBack, a naprawiam przez accessibilityRole i jedną etykietę.
- Kontrast: obramowanie pól ma kontrast 1,43:1 zamiast wymaganych 3:1. Teksty spełniają próg 4,5:1. Naprawa: ciemniejszy kolor #59636e.
- Duża czcionka: przy największej czcionce tekst w kartach się ucina. Sprawdzam to w ustawieniach emulatora, a naprawiam przez minHeight.

Przed usunięciem aplikacja pyta o potwierdzenie i podaje nazwę rekordu, a zwierzęcia z czynnościami nie da się usunąć. To prostsze niż przycisk "Cofnij", a rekordy usuwa się rzadko.

Unikam zawstydzania, czyli emocjonalnej manipulacji użytkownikiem, np. powiadomień typu "Burek czeka, a Ty znowu zapomniałeś".

Źródła: [6], [7], [8], [9].

## T5. Audyt i decyzje inżynierskie

1. Zidentyfikuj trzy ryzyka jakościowe w projekcie i oceń każde w skali 1–3 według prawdopodobieństwa i wpływu.
2. Ustal kolejność działań naprawczych. Wyjaśnij, dlaczego wybrałeś właśnie taką kolejność.
3. Opisz kompromis między terminem realizacji a jakością, który mógłby wystąpić w Twoim projekcie. Jakiej jakości nie wolno poświęcić?

| Ryzyko | Prawdopodobieństwo (1–3) | Wpływ (1–3) | Priorytet i uzasadnienie | Działanie |
| ------ | -----------------------: | ----------: | ------------------------ | --------- |
| Brak testów i CI: zmiany z laboratorium 3 mogą zepsuć dodawanie czynności | 3 | 2 | 6: przed oddaniem zmian jest dużo, a test ręczny łatwo coś pominie | testy walidacji i serwisów, pipeline w GitHub Actions |
| Błędy dat: czynność trafia do złego tygodnia albo poprawna data zostaje odrzucona | 2 | 2 | 4: tydzień liczony w czasie lokalnym, a dane zapisane w UTC | testy brzegowe z ustalonym now (niedziela 23:59, poniedziałek 00:00) |
| Utrata danych przy zmianie schematu bazy | 1 | 3 | 3: dziś jest jedna wersja schematu, ale skutek byłby nieodwracalny | test migracji przed pierwszą zmianą schematu |

**Wnioski i źródła:**

Kolejność wynika z iloczynu prawdopodobieństwa i wpływu. Testy są pierwsze, bo zabezpieczają naprawę pozostałych ryzyk. Test migracji robię przed pierwszą zmianą schematu, bo jej skutek byłby nieodwracalny.

Przy braku czasu przesuwam wygląd i część testów interfejsu. Nie poświęcam spójności danych: walidacji, klucza obcego i potwierdzenia usuwania.

Źródła: analiza własnego projektu, [1], [4].

## Bibliografia

1. React Native, "Testing", https://reactnative.dev/docs/testing-overview, dostęp 06.12.2026.
2. Expo, "Unit testing with Jest", https://docs.expo.dev/develop/unit-testing/, dostęp 06.12.2026.
3. Atlassian, "Continuous integration vs. delivery vs. deployment", https://www.atlassian.com/continuous-delivery/principles/continuous-integration-vs-delivery-vs-deployment, dostęp 06.12.2026.
4. GitHub Docs, "Continuous integration", https://docs.github.com/en/actions/get-started/continuous-integration, dostęp 06.12.2026.
5. OWASP, "M9: Insecure Data Storage", https://owasp.org/www-project-mobile-top-10/2023-risks/m9-insecure-data-storage, dostęp 06.12.2026.
6. React Native, "Accessibility", https://reactnative.dev/docs/accessibility, dostęp 06.12.2026.
7. W3C, "Understanding Success Criterion 1.4.3: Contrast (Minimum)", https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html, dostęp 06.12.2026.
8. W3C, "Understanding Success Criterion 1.4.11: Non-text Contrast", https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html, dostęp 06.12.2026.
9. Deceptive Patterns, "Confirmshaming", https://www.deceptive.design/types/confirmshaming, dostęp 06.12.2026.
