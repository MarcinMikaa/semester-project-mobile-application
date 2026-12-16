# Bezpieczeństwo i prywatność

## Przechowywane dane

Aplikacja nie ma konta użytkownika, nie łączy się z siecią i nie ma analityki. Wszystkie dane są w jednym pliku SQLite (`petcare.db`) na urządzeniu.

| Dane | Cel | Czy niezbędne |
| --- | --- | --- |
| imię i gatunek zwierzęcia | rozróżnienie zwierząt na listach i w formularzu | tak, bez nich nie da się przypisać czynności |
| rodzaj, data i godzina czynności | historia opieki i podsumowanie tygodnia | tak, to główne dane aplikacji |
| opis czynności | notatka, np. dawka leku | tak, wymagany przez kartę, ale użytkownik decyduje o treści |

Aplikacja nie zbiera danych właściciela, lokalizacji, zdjęć ani kontaktów i nie prosi o żadne uprawnienia w czasie działania.

## Zagrożenia i zabezpieczenia

| Zagrożenie | Skutek | Zabezpieczenie |
| --- | --- | --- |
| ktoś odczyta plik bazy: z odblokowanego telefonu, z telefonu z rootem albo z kopii zapasowej | ujawnienie historii opieki, w tym leków i wizyt; stałe godziny spacerów pokazują, kiedy nikogo nie ma w domu | minimum danych; pod opisem wskazówka, żeby nie wpisywać danych osobowych; brak wysyłania danych poza urządzenie |
| utrata danych: wyczyszczenie danych aplikacji, odinstalowanie, nieudana migracja | utrata całej historii, bo nie ma kopii na serwerze | migracja schematu w transakcji z wersją w `PRAGMA user_version`; potwierdzenie przed usunięciem; blokada usunięcia zwierzęcia z czynnościami |
| niepoprawne dane albo próba wstrzyknięcia SQL przez pola tekstowe | zepsute rekordy, czynność bez zwierzęcia | zapytania z parametrami `?` (tekst nigdy nie jest sklejany z SQL); walidacja w serwisach; `NOT NULL`, `CHECK` i klucz obcy w bazie |
| sekrety lub zbędne pliki w repozytorium | wyciek kluczy, śmieci w historii | brak kluczy i haseł w projekcie; `.gitignore` obejmuje lokalne pliki `.env*.local`, klucze i certyfikaty (`*.jks`, `*.p8`, `*.p12`, `*.key`, `*.pem`) oraz katalogi budowania; ustawienia edytora (`.vscode/`) usunięte z repozytorium |
| zbyt szerokie uprawnienia CI | workflow mógłby zmieniać repozytorium | `permissions: contents: read` w `ci.yml`, token może tylko czytać kod |

Kontrola sekretów w historii repozytorium:

```powershell
git log -p --all | Select-String -Pattern "api[_-]?key", "secret", "password", "token", "PRIVATE KEY"
```

Wynik: tylko fałszywe trafienia, czyli nazwy pakietów w `package-lock.json` (`js-tokens`, `@csstools/css-tokenizer`) oraz zasady w `CONTRIBUTING.md` i `requirements.md`, które zakazują umieszczania tokenów i sekretów. W repozytorium nie ma kluczy, haseł ani tokenów.

## Ograniczenia

- **Baza nie jest szyfrowana.** Ochronę daje tylko blokada ekranu telefonu i szyfrowanie pamięci przez Androida. Szyfrowanie bazy (np. SQLCipher) wymagałoby własnego buildu zamiast Expo Go.
- **Kopia zapasowa Androida.** Nie zmienialiśmy domyślnego `android.allowBackup`, więc w samodzielnej wersji aplikacji kopia Androida może zawierać bazę. Zostawiamy tak, bo kopia chroni przed utratą danych przy zmianie telefonu.
- **Brak eksportu danych.** Jedyną kopią jest plik na urządzeniu.

## Dostępność i odpowiedzialne projektowanie

- **Kontrast obramowania pól:** zmieniony z 1,43:1 na 3,45:1 (WCAG wymaga dla kontrolek co najmniej 3:1).
- **Etykiety dla czytnika ekranu:** przyciski mają rolę i etykiety, np. "Usuń czynność" zamiast samego "Usuń". Karty na liście czytane są jako jedna całość ("Spacer, Burek, data"). Błędy pól i komunikaty po zapisie są ogłaszane przez `accessibilityLiveRegion`.
- **Elementy dotykowe:** mają co najmniej 48 dp wysokości (`TOUCH_TARGET`).
- **Nieodwracalne usuwanie:** wymaga potwierdzenia z nazwą rekordu. Zwierzęcia z czynnościami nie da się usunąć.
- **Bez manipulacji:** aplikacja nie ma powiadomień ani komunikatów, które wywołują poczucie winy, żeby zwiększyć liczbę otwarć.
