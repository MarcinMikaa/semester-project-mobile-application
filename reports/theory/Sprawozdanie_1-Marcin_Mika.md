# Sprawozdanie 1 – Budowa aplikacji mobilnych z użyciem technologii frontendowych

**Imię i nazwisko studenta:** Marcin Mika
**Grupa:** 41_Inf_FD_ST_7
**Data:** 22.10.2026 r.

## Temat zajęć

**Główne technologie i frameworki frontendowe do budowy aplikacji mobilnych**

Omówienie kluczowych technologii frontendowych wykorzystywanych w tworzeniu aplikacji mobilnych, takich jak **React Native**, **Flutter**, **NativeScript**.  
Porównanie i kontrastowanie tych technologii pod kątem **wydajności**, **łatwości użycia** i **wsparcia społeczności**.  
Omówienie najważniejszych **narzędzi deweloperskich** i **systemów kontroli wersji** (VS Code, Android Studio, Xcode, Git).

## Cele ćwiczenia

1. Zrozumienie różnic między frameworkami React Native, Flutter i NativeScript.
2. Poznanie podstawowych narzędzi deweloperskich wykorzystywanych w tworzeniu aplikacji mobilnych.
3. Poznanie zasad pracy zespołowej z wykorzystaniem systemu Git.
4. Wyciągnięcie wniosków dotyczących doboru technologii do konkretnego typu projektu mobilnego.

## Pytania kontrolne i odpowiedzi

### Technologie i frameworki frontendowe

1. **Jakie są główne różnice między React Native, Flutter i NativeScript?**  
   _Odpowiedź:_ Wszystkie trzy pozwalają napisać aplikacje mobilne na Android'a i IOS'a, z różnicą, że React Native oraz NativeScript korzystają z JavaScript'a/TypeScript'a, natomiast Flutter z Dart'a.
   Drugą różnicą jest fakt, jak wyświetlają one interfejs. React Native i NativeScript korzystają z gotowych elementów, Flutter rysuje wszystko sam.

2. **Jak każdy z tych frameworków renderuje interfejs użytkownika na urządzeniach mobilnych?**  
   _Odpowiedź:_ React Native komponenty napisane w kodzie aplikacji zamienia na systemowe elementy systemu Android lub IOS.
   NativeScript działa bardzo podobnie do wcześniej wspomnianego React Native, który tak samo zamienia komponenty z kodu na gotowe istniejące elementy systemu np. przyciski, czy róznego rodzaju pola.
   Flutter natomiast nie korzysta z elementów stystemu, ponieważ posiada swój własny slinik graficzny odpowiedzialny za rysowanie elementów na ekranie.

3. **Kiedy warto wybrać Fluttera, a kiedy React Native lub NativeScript?**  
   _Odpowiedź:_ Fluttera warto wybrać w momencie gdy nasza aplikacja ma wyglądać identycznie na każdym urządzeniu mobilnym, czy też kiedy zależy nam na bardziej dopracowanym UI i większą ilością animacji.
   React Native sprawdzi się najlepiej gdy znamy już Javascript'a/Typescript'a i samą bibliotekę React, ponieważ nie wymaga to od nas zmiany w technologii której piszemy.
   NativeScript sprawdzi się gdy projekt jest już napisany w Angualrze albo gdy aplikacja potrzebuje więcej funkcjonalności telefonu.

4. **Jakie są mocne i słabe strony React Native w porównaniu do Fluttera?**  
   _Odpowiedź:_ Największą zaletą React Native jest na pewno fakt, że jest ona oparta na JavaScript, przez co łatwiej znaleźć programiastów wykorzystujących tą technologie i gotowe biblioteki. Aplikacje też są bardziej intuicyjne dla użytkowników, ponieważ wykorzystuje on elementy systemowe, do których użytkownicy są już przyzwyczajeni. Z wad musimy wwymienić fakt, że jest on często zależny od zewnętrzych bibliotek, które z czasem przestają być wspierane. A Flutter posiada swój zestaw gotowych elementów. Minusem Fluttera jest to, że musimy się przestawiać na kompletnie inny język.

5. **Jak Flutter radzi sobie z wydajnością w porównaniu do innych rozwiązań hybrydowych?**  
   _Odpowiedź:_ Flutter bardzo dobrze radzi sobie z wydajnością. Jego kod w Dart jeszcze przed instalacją jest zamieniany na kod maszynowy przez co działa szybko. Dodatkowo jego własny silnik graficzny działa rysuje obraz bezpośrednio na karcie graficznej, co za tym idzie animacje są dużo płynniejsze. W porównaniu do React Native bardziej wyczuwalna różnica jest tylko przy dużo bardziej zaanimowanych aplikacjach, w klasycznych aplikacjach różnica jest praktycznie nie wykrywalna.

6. **Jak NativeScript integruje się z natywnymi API urządzenia?**  
   _Odpowiedź:_ W NaativeScript z funkcji telefonu, takich jak aparat, czy GPS korzysta się bezpośrednio w kodzie JS/TS. Przy budowaniu apliakcji tworzy on opis wszystkich funkcji Android'a i IOS'a, a następnie udostępnia je przez co możemy używać ich jak zwykłe elementy JavaScript.

7. **Który framework ma obecnie największe wsparcie społeczności i dlaczego?**  
   _Odpowiedź:_ Największe wsparcie społeczności wydaje mi się, że podobnie mają React Native i Flutter. React Native bo opiera się na JavaScripcie, który jest jednym z najpopularniejszych języków, a także rozwija go Meta. Dlatego ma też dużo customowych bibliotek i ofert pracy. Flutter jest wspierany przez Google, co za tym idzie też ma duża społeczność za sobą.

8. **W jakich przypadkach lepiej wybrać framework natywny zamiast hybrydowego?**  
   _Odpowiedź:_ Aplikację natywną warto napisać, gdy intensywnie korzysta z funkcji telefonu, np. rozszerzonej rzeczywistości, zaawansowanych opcji aparatu albo Bluetootha. Lepiej sprawdza się też, gdy liczy się maksymalna wydajność albo gdy aplikacja ma działać z zegarkiem, samochodem lub widżetami na ekranie głównym. Ma sens również wtedy, gdy aplikacja powstaje tylko na jeden system. Nowe funkcje Androida i iOS najszybciej trafiają właśnie do technologii natywnych.

9. **Jakie języki programowania są używane w poszczególnych frameworkach?**  
   _Odpowiedź:_ React Native wykorzystuje JavaScript i TypeScript, ale też czasem Kotlin lub Jave, jeśli chcemy dopisać dodatkowe funkcje systemowe na Androida, lub Swift na IOS'a.
   Flutter używa Darta, ale funkcje systemowe też pisze się w Kotlinie i Swiftcie.
   NatvieScript używa JavaScript/TypeScript, a do funkcji systemowych nie są wymagane żadane dodatkowe języki.

10. **Jak wygląda proces budowania i publikacji aplikacji w każdym z frameworków?**  
    _Odpowiedź:_ W każdym z tych frameworków najpierw buduje się wersję produkcyjną aplikacji. W React Native zwykle robi się to narzędziem Expo. Buduje ono aplikację w chmurze i pozwala wysyłać drobne aktualizacje bez ponownej publikacji w sklepie. We Flutterze służą do tego polecenia flutter build appbundle i flutter build ipa, a w NativeScript polecenie ns build z opcją --release. Aplikację trzeba podpisać cyfrowo. Wersję na iOS można zbudować tylko na Macu, chyba że korzysta się z budowania w chmurze. Gotową aplikację wysyła się do Google Play i App Store. Tam przed publikacją przechodzi weryfikację.

### Techniki i narzędzia programistyczne

11. **Jakie funkcje Visual Studio Code są szczególnie przydatne w tworzeniu aplikacji mobilnych?**  
    _Odpowiedź:_ VS Code jest lekki i szybko się uruchamia. Podczas pisania podpowiada kod i od razu zaznacza błędy. Aplikację i polecenia frameworka uruchamia się we wbudowanym terminalu. Debuger pozwala zatrzymać program w wybranym miejscu i sprawdzić wartości zmiennych, a z Gita można korzystać w panelu bocznym, bez wpisywania poleceń. Obsługę React Native, Fluttera i wielu innych technologii dodają rozszerzenia.

12. **Czym różni się Android Studio od Xcode?**  
    _Odpowiedź:_ Android Studio to środowisko od Google do tworzenia aplikacji typowo na Androida w Kotlinie lub Javie. Działa na Windowsie, macOS i Linuksie, oraz posiada wbudowany emulator Androida, menadzer SDK i system budowania. Xcode jest stworzony przez Apple do aplikacji na IOS i macOS pisanych w Swiftcie lub Objective-C. Działa tylko na Macu. Zawiera symulator iPhone’a oraz narzędzia do podpisywania aplikacji i wysyłania jej do App Store. Przy React Native czy Flutterze kod pisze się zwykle w VS Code, ale oba środowiska i tak trzeba zainstalować: z Android Studio pochodzą SDK i emulator, a Xcode buduje wersję na iOS.

13. **Jakie rozszerzenia VS Code usprawniają pracę z React Native lub Flutterem?**  
    _Odpowiedź:_ Do Fluttera instaluje się rozszerzenia Flutter i Dart. Dodają podpowiedzi, szybkie przeładowanie aplikacji, debugowanie i dostęp do ich DevToolsów. Przy React Native przydają się React Native Tools od Microsoftu, z których uruchamia się i debuguje aplikację w edytorze. Projekty na Expo obsługuje rozszerzenie Expo Tools, podpowiadające ustawienia w plikach konfiguracyjnych. W obu przypadkach warto dodać ESLint i Prettier do pilnowania jakości i formatowania kodu oraz GitLens, który pokazuje historię zmian w każdym pliku.

14. **Jak przebiega proces debugowania aplikacji mobilnej w VS Code lub Android Studio?**  
    _Odpowiedź:_ Aplikacje uruchamia się w trybie debugowania na emulatorze lub telefonie podłączonym po kablu. W kodzie ustawia się breakpointy, w których program się zatrzymuje, możemy podejrzeć i przeanalizować wartości oraz sprawdzić kod linia po linijce. Komuniakty o ewentulanych błędach nabieżąco pojawiają się w konsoli. Dodatkowo w Android Studio mamy okno Logcat, Flutter swoje Flutter DevTools, a React Native ma React Native DevTools.

15. **Jakie są zalety używania emulatorów i symulatorów w procesie testowania aplikacji?**  
    _Odpowiedź:_ Emulator na Android i symulator na iOS pozwalają testować aplikację bez fizycznego telefonu. Bardzo szybko można sprawdzić ją na różnych modelach, rozmiarach ekranu i wersjach systemu. Łatwo też odtworzyć sytuacje, które na prawdziwym telefonie trudno wywołać, np. zmianę lokalizacji GPS, słabe połączenie z internetem albo obrót ekranu. Urządzenie można w każdej chwili przywrócić do stanu początkowego. Emulator nie oddaje jednak dokładnie wydajności prawdziwego telefonu i nie obsługuje w pełni aparatu, Bluetootha ani czujników.

16. **Jakie problemy mogą wystąpić przy konfiguracji środowiska deweloperskiego i jak je rozwiązać?**  
    _Odpowiedź:_ Jeśli brakuje zmiennej środowiskowej ANDROID_HOME, narzędzia nie widzą Android SDK. Emulator działa bardzo wolno, gdy w systemie lub BIOS-ie wyłączona jest wirtualizacja sprzętowa. Gdy projekt nagle przestaje się budować, zwykle pomaga wyczyszczenie plików tymczasowych albo usunięcie folderu node_modules i ponowna instalacja zależności.

17. **Jak działa system kontroli wersji Git i dlaczego jest istotny w projektach zespołowych?**  
    _Odpowiedź:_ Git zapisuje historię projektu jako commity, czyli kolejne stany kodu z opisem zmian. Każdy programista ma u siebie pełną kopię repozytorium razem z historią. Można wrócić do dowolnej wcześniejszej wersji i sprawdzić, kto i kiedy zmienił daną linijkę. W zespole kilka osób może więc pracować nad jednym projektem jednocześnie, nie nadpisując sobie nawzajem pracy. Jeśli dwie osoby zmienią to samo miejsce, Git zgłasza konflikt, który rozwiązuje się ręcznie.

18. **Jakie korzyści daje korzystanie z GitHub lub GitLab w pracy zespołowej?**  
    _Odpowiedź:_ GitHub i GitLab trzymają repozytorium na serwerze. Cały zespół ma przez to dostęp do aktualnego kodu, a projekt ma kopię zapasową. Zmiany przed dołączeniem do projektu przegląda się i komentuje w pull requestach. Błędy i zadania zapisuje się jako zgłoszenia, a pracę planuje na tablicach. Właściciel repozytorium decyduje, kto ma do niego dostęp i kto zatwierdza zmiany. Oba serwisy mają też wbudowane CI/CD do automatycznego testowania i budowania aplikacji. GitLaba można dodatkowo zainstalować na własnym serwerze firmy.

19. **Na czym polega workflow oparty o branchowanie, pull requesty i code review?**  
    _Odpowiedź:_ Na głównej gałęzi (main) zawsze jest działająca wersja aplikacji. Do każdej nowej funkcji albo poprawki programista tworzy osobną gałąź, np. feature/logowanie, i tam zapisuje swoje zmiany. Gdy skończy, wysyła gałąź na GitHuba lub GitLaba i otwiera pull request, czyli prośbę o dołączenie zmian do main. Inni członkowie zespołu czytają kod (code review), komentują go i proszą o poprawki, a w tym czasie automatycznie uruchamiają się testy. Po akceptacji i udanych testach gałąź łączy się z main i można ją usunąć. Błędy wychodzą na jaw przed trafieniem do głównej wersji, a każdy w zespole widzi, nad czym pracują pozostali.

20. **Jak zintegrować Git z procesem CI/CD w projekcie mobilnym?**  
    _Odpowiedź:_ CI/CD oznacza automatyczne testowanie, budowanie i wdrażanie aplikacji po każdej zmianie w repozytorium. Kroki opisuje się w pliku konfiguracyjnym. Po każdym pushu lub otwarciu pull requesta serwer pobiera kod, instaluje zależności i uruchamia testy. Po połączeniu zmian z main buduje pliki .aab i .ipa i może je od razu wysłać do testerów albo do sklepów. Klucze do podpisywania aplikacji trzyma się w ukrytych ustawieniach CI, nie w repozytorium. Wersję na iOS buduje maszyna z macOS.

## Wnioski końcowe

Podsumuj najważniejsze wnioski z ćwiczenia:

- Który framework wybrałbyś do własnego projektu i dlaczego?
- Jakie narzędzia najbardziej ułatwiły pracę?
- Jakie problemy napotkałeś i jak je rozwiązałeś?

_Odpowiedź:_ Do własnego projektu wybrałem React Native z Expo. Znam TypeScript i Reacta, więc nie mam potrzeby uczenia się Reacta czy innego języka. React Native ma też dużo bibliotek i dużą społeczność, a Expo buduje wersję na iOS w chmurze, więc nie potrzebuję własnego Maca.

W pracy najbardziej przydały mi się trzy narzędzia. VS Code z rozszerzeniami do React Native służył do pisania kodu. Na emulatorze Androida szybko sprawdzałem zmiany. Git i GitHub przechowywały historię kodu, więc mogłem wrócić do działającej wersji.

Problemy, które początkowo napokałem to błędy z niepoprawną konfiguracją.
