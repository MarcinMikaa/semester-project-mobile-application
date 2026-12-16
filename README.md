# PetCare - MOB-029

[![CI](https://github.com/MarcinMikaa/semester-project-mobile-application/actions/workflows/ci.yml/badge.svg)](https://github.com/MarcinMikaa/semester-project-mobile-application/actions/workflows/ci.yml)

Mobilna aplikacja do prowadzenia dziennika opieki nad zwierzętami. Opiekun zapisuje zwierzęta i czynności opiekuńcze (karmienie, spacer, leki, pielęgnacja czy wizyta u weterynarza), przegląda je, wyszukuje i filtruje, planuje czynności na kolejne dni oraz widzi, ile czynności wykonano dla zwierzęcia w danym tygodniu.

- Karta biznesowa: [`business-requirements_29.md`](business-requirements_29.md)
- Wymagania wspólne: [`requirements.md`](requirements.md)
- Zasady pracy: [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Architektura: [`docs/architecture.md`](docs/architecture.md)
- Testy: [`docs/testing.md`](docs/testing.md)
- Bezpieczeństwo i prywatność: [`docs/security.md`](docs/security.md)
- Użycie narzędzi AI: [`docs/ai-usage.md`](docs/ai-usage.md)

## Technologia i wersje

Uzasadnienie wyboru: [`docs/technology-decision.md`](docs/technology-decision.md).

|       Element       |                          Wersja                          |
|---------------------|----------------------------------------------------------|
| React Native        | 0.88.1                                                   |
| Expo SDK            | 58                                                       |
| React               | 19.3.0                                                   |
| TypeScript          | ~6.0.3                                                   |
| Nawigacja           | expo-router ~58.0.30                                     |
| Node.js             | 22.22.2                                                  |
| npm                 | 10.9.7                                                   |
| Android Studio      | 2026.2.2                                                 |
| Urządzenie testowe  | emulator Medium Phone (API 37) i iPhone, Expo Go         |
| System deweloperski | Windows 11                                               |
| Baza danych         | expo-sqlite ~58.0.18                                     |
| Identyfikatory UUID | expo-crypto ~58.0.8                                      |
| Wybór daty i godziny| @react-native-community/datetimepicker 9.2.1             |
| Testy               | Jest 30, jest-expo ~58.0.14                              |
| Lint                | ESLint 9, eslint-config-expo ~58.0.4                     |

## Wymagania środowiskowe

- Git
- Node.js w wersji z tabeli
- Android Studio z zainstalowanymi:
  - Android SDK Platform
  - Android SDK Build-Tools
  - Android Emulator
  - Android SDK Platform-Tools
  - utworzonym urządzeniem wirtualnym (AVD)

## Instalacja

```powershell
git clone https://github.com/MarcinMikaa/semester-project-mobile-application.git
cd semester-project-mobile-application
npm ci
```

## Uruchomienie

1. Uruchom emulator w Android Studio.
2. W katalogu projektu wpisz:

   ```powershell
   npx expo start
   ```

3. Naciśnij `a`. Expo CLI zainstaluje na emulatorze Expo Go zgodne z SDK 58 i otworzy aplikację.

### Na iPhonie

Expo Go na iOS wymaga zalogowania na to samo konto Expo w terminalu i w aplikacji.

1. Zaloguj się w terminalu bez przeglądarki. Jeśli konto zakładasz przez Google, najpierw ustaw hasło w ustawieniach konta na expo.dev.

   ```powershell
   npx expo login --no-browser
   ```

2. W Expo Go dotknij awatara w prawym górnym rogu i zaloguj się na to samo konto.
3. Uruchom `npx expo start` i zeskanuj kod QR aparatem iPhone'a. Telefon i komputer muszą być w tej samej sieci Wi-Fi, a Expo Go potrzebuje zgody na dostęp do sieci lokalnej. Jeśli sieć blokuje połączenie, użyj `npx expo start --tunnel`.

## Testy

```powershell
npm test
npm run typecheck
npm run lint
```

Te same kroki wykonuje CI w GitHub Actions przy każdym `push` i pull requeście. Opis testów i scenariusze ręczne: [`docs/testing.md`](docs/testing.md).

## Zakres funkcji

- [x] Szkielet aplikacji z nawigacją: zakładki Czynności, Plan, Zwierzęta i Tydzień (podsumowanie)
- [x] Czynności: dodawanie, lista, szczegóły, edycja i usuwanie z potwierdzeniem (FR-01, FR-03, FR-04)
- [x] Zwierzęta: dodawanie, lista, edycja i usuwanie zablokowane, gdy zwierzę ma czynności (FR-02, BR-04)
- [x] Wyszukiwanie w opisie, filtr po zwierzęciu i rodzaju, sortowanie po dacie w obu kierunkach (FR-05, FR-06, FR-07)
- [x] Walidacja pól, komunikaty błędów, pustej listy, zapisu i usunięcia (FR-08, FR-09)
- [x] Liczba czynności zwierzęcia w wybranym tygodniu, po rozwinięciu lista tych czynności (FR-10, BR-02)
- [x] Trwałe przechowywanie danych w SQLite (FR-11)
- [x] Testy automatyczne i CI w GitHub Actions
- [x] Planowanie czynności (v1.1.0): zakładka Plan z zaległymi i nadchodzącymi, oznaczanie jako wykonanej

## Znane ograniczenia

- Imiona zwierząt zaczynające się od polskiej litery mogą trafić na koniec listy (sortowanie `COLLATE NOCASE` rozpoznaje tylko litery ASCII).
- Baza danych na urządzeniu nie jest szyfrowana (szczegóły w [`docs/security.md`](docs/security.md)).