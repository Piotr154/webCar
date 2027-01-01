# WebCar — aplikacja mobilna: plan Sprintu 2

Stan: 2 stycznia 2027 · wersja dokumentu 2.25 · zgodna z kontekstem v2.73 i planem Sprintu 1 w wersji 1.41

## W skrócie

**Sprint 2 jest zamknięty (2 I).** Wszystkie ekrany i funkcje tego sprintu są w kodzie. Do Sprintu 3 przeszły W3, W5 i W6 razem z nieodhaczonymi kryteriami A10–A14, które trzeba sprawdzić na iPhonie (`context/plan_sprintu_3.md`).

Podział na moduły, zasady pracy, Definition of Done i kontrakt między A i B są takie same jak w Sprincie 1 (`context/plan_sprintu_1.md`). Ten plik opisuje tylko zadania Sprintu 2. Numeracja zadań ciągnie się dalej: A10…, B11…, W5… (A9 skreślone w wersji 2.1).

- **A — Jazda i łączność (Piotrek):** pełny ekran jazdy STICK (01–03, 06, 07).
- **B — Profile i ustawienia (Jagoda):** profile (10–11B), Drive settings (13), Light & sound (14, 19), Radio (18, 18A).
- **Razem (+ Wojtas i Wojtek):** test hotspot + ESP32 (W3, przeniesiony ze Sprintu 1), pierwsza jazda z aplikacji z kołami w powietrzu, demo.

**Cel Sprintu 2:** auto jedzie sterowane z aplikacji (koła w powietrzu). Ekran jazdy STICK ma wszystkie funkcje z makiet 01–03, 06 i 07. Profile i trzy ekrany ustawień działają z autozapisem, a każda zmiana od razu trafia do auta.

**Gdy brakuje czasu,** przesuwacie zadania oznaczone „Może poczekać”. Zawór bezpieczeństwa z planu Sprintu 1: jeśli po Sprincie 2 ktoś jest w tyle, ekran Telemetry (15–17) przechodzi do drugiej osoby.

## Sprint 2: pełna jazda i ustawienia

**Demo — scenariusz do odegrania na iPhonie (z symulatorem; punkty 7–8 na prawdziwym aucie):**

1. Menu → Driver profiles → + NEW PROFILE → nazwa `MAJA` → CREATE. Próba utworzenia `maja` drugi raz: CREATE nieaktywny.
2. Zaznaczenie MAJA → USE THIS PROFILE → karta MAJA ma ACTIVE, symulator wypisuje `cfg` profilu MAJA. Edycja nazwy ołówkiem, usunięcie innego profilu przez okno potwierdzenia.
3. Drive settings: zmiana POWER LIMIT i BLINKERS → symulator od razu wypisuje `cfg`, Home pokazuje nowy limit.
4. Light & sound: po wejściu symulator wypisuje `act led` z `on: 1`, po wyjściu z `on: 0`. Zmiana koloru i jasności → `cfg`. TEST HORN z symulatorem → `act horn`; bez symulatora → okienko NO CONNECTION.
5. Radio: wybór stacji → `act radio`, NOW PLAYING i korektor pokazują grającą stację; OFF → NOW PLAYING „—”.
6. DRIVE → ekran jazdy wygląda jak 01/01A. CRUISE (02), E-STOP włączany i zwalniany przytrzymaniem (03), HORN, LED, menu w trakcie jazdy (07) i BACK TO DRIVING, pauza symulatora (`p`) → po ok. 4 s CONNECTION LOST (06) z RETRY i QUIT.
7. Prawdziwe ESP32 w hotspocie: Home ONLINE, reset ESP32 → OFFLINE i samo ONLINE (W3).
8. Jazda z aplikacji z kołami w powietrzu: FWD/REV kręcą kołami, serwo skręca stopniowo z drążkiem, failsafe po wyjściu z telefonem poza zasięg (W5).

**Zadania Sprintu 2** — szczegóły każdego zadania w kolejnych sekcjach.

| ID | Zadanie | Kto | Zależy od | Priorytet | Issue | Status |
|---|---|---|---|---|---|---|
| W3 | Test na sprzęcie: hotspot + ESP32 + aplikacja (ze Sprintu 1) | A+B | A3, płytka, firmware | Musi | #7 | Przeniesione do Sprintu 3 |
| A10 | Ekran jazdy STICK — wygląd (01, 01A) | A | A7, B6 | Musi | #63 | Gotowe |
| A11 | CRUISE i E-STOP (02, 03) | A | A10 | Musi | #64 | Gotowe |
| A12 | HORN, LED, początek i koniec sesji | A | A10 | Musi | #65 | Gotowe |
| A13 | Menu w trakcie jazdy (07) | A | A10, B7 | Musi | #66 | W kodzie, test na iPhonie w Sprincie 3 (W6) |
| A14 | CONNECTION LOST (06) | A | A10 | Musi | #67 | W kodzie, test na iPhonie w Sprincie 3 (W6) |
| B11 | Komponenty ustawień | B | B6 | Musi (na start) | #68 | Gotowe |
| B12 | Ekran Driver profiles (10, 10A) | B | B5, B11 | Musi | #69 | Gotowe |
| B13 | Okna profili (11, 11A, 11B) | B | B12 | Musi | #70 | Gotowe |
| B14 | Ekran Drive settings (13) | B | B11 | Musi | #71 | Gotowe |
| B15 | Ekran Light & sound (14, 19) | B | B11 | Musi | #72 | Gotowe |
| B16 | Ekran Radio (18, 18A) | B | B11 | Musi | #73 | Gotowe |
| B17 | Testy jednostkowe reguł nazwy profilu | B | B13 | Może poczekać | #74 | Gotowe |
| W5 | Pierwsza jazda z aplikacji (koła w powietrzu) | A+B | W3, A10–A12, firmware (`drv`, failsafe, E-STOP, `limit`) | Musi | #75 | Przeniesione do Sprintu 3 |
| W6 | Demo Sprintu 2, plan Sprintu 3 | A+B | wszystkie | Musi | #76 | Plan gotowy, demo przeniesione do Sprintu 3 |

**Tablica:** GitHub Projects „WebCar — Sprint 2” (osobna od tablicy Sprintu 1). Każde zadanie to issue z etykietą `sprint-2` i właścicielem.

**Kolejność.** A zaczyna od A10, bo A11–A14 dokładają do niego funkcje. B zaczyna od B11, bo bez niego nie powstanie żaden ekran ustawień; potem B12 → B13 → B14 → B15 → B16.

## Do ustalenia

1. **Wartość `HARD_CAP_PCT`** (ograniczenie mocy niezależne od profilu, sekcja 12 kontekstu): pytanie do Wojtasa i Wojtka, najlepiej przed W5.

**Ustalone:**

- **Płytka i firmware `drv`** mają być lada moment (stan na 2 I), dlatego W3 i W5 przeszły do Sprintu 3.
- **Protokół v1.1 potwierdzony przez Wojtasa i Wojtka** (kontekst, sekcje 4, 6 i 9):
   - failsafe i zamykanie połączenia po ok. 1 s; failsafe zeruje też `c`, a w trakcie jazdy włącza E-STOP;
   - przez ok. 4 s uzbrajania regulatora telemetria ma `es` = 1;
   - auto-stop działa tylko przy `c` = 1, `g` > 0, wyłączonym E-STOP i `as` = 0; błąd przedniego czujnika (`null`) zatrzymuje auto jak przeszkoda;
   - `act radio` z utworem, który już gra, nic nie zmienia, a nowe połączenie zaczyna ze zgaszoną taśmą.

## Sprint 2 — zadania wspólne

### W3 — Test na sprzęcie: hotspot + ESP32 + aplikacja

**A + B + Wojtas albo Wojtek · gdy płytka główna i firmware mają serwer WebSocket**

**Przeniesione do Sprintu 3.** Kroki i kryteria są w planie Sprintu 1 (sekcja W3); od wersji 1.39 krok 5 sprawdza też odcięcie zasilania ESP32. Issue #7.

### W5 — Pierwsza jazda z aplikacji (koła w powietrzu)

**A + B + Wojtas albo Wojtek · zależy od: W3, A10–A12, firmware (warunek niżej)**

**Przeniesione do Sprintu 3:** na koniec Sprintu 2 nie było jeszcze płytki głównej i firmware. Warunek, kroki i kryteria niżej bez zmian, a plan Sprintu 3 dokłada jeden krok.

**Po co:** jazda z aplikacji na aucie miała twardy termin — koniec Sprintu 2. To pierwszy test napędu i serwa sterowanych przez aplikację.

**Warunek:** regulator w trybie Fwd/Rev i skalibrowany (sekcja 4 kontekstu), a firmware obsługuje:

- `drv`: PWM ESC i serwa (`1500 + s × 2,5` µs obcięte do 1250…1750);
- failsafe po ok. 1 s: moc 0, koła prosto, a gdy auto jechało — E-STOP;
- `act estop` z zatrzaskiem i `es` w telemetrii — bez tego nie da się zwolnić E-STOP-u po failsafe;
- `limit` z `cfg` — bez tego limit 30 % z profilu nic nie ogranicza;
- samodzielny powrót do hotspotu po utracie zasięgu.

1. Auto na podstawce, koła w powietrzu. Profil z limitem mocy 30 % (domyślny).
2. DRIVE → FWD i REV: koła kręcą się w odpowiednią stronę, moc rośnie i spada stopniowo jak w symulatorze.
3. Drążek: serwo skręca proporcjonalnie do wychylenia, bez drgań w środku. Kierunkowskazy włączają się przy wyraźnym skręcie i gasną przy powrocie (jeśli firmware je ma).
4. E-STOP (przytrzymanie ok. 1 s): koła stają, pedały nie działają. Zwolnienie też przytrzymaniem.
5. Zworka regulatora: FWD, potem REV, aż moc spadnie do 0, puśćcie pedał i naciśnijcie REV ponownie. Koła mają od razu ruszyć do tyłu. Jeśli ruszają dopiero przy kolejnym naciśnięciu, zworka jest dalej w fabrycznym Fwd/Br/Rev.
6. Hamowanie przy mocy 0: otwórzcie menu w trakcie jazdy i zapiszcie, czy koła stają od razu, czy się toczą. Od tego zależy, czy auto-stop potrzebuje impulsu wstecz (sekcja 12 kontekstu, pkt 12).
7. Zamknięcie aplikacji w trakcie jazdy → koła stają najpóźniej po ok. 1 s. E-STOP zwykle się wtedy nie włącza, bo aplikacja zdąży wysłać moc 0 — tak ma być.
8. Failsafe: włączcie CRUISE i odejdźcie z telefonem poza zasięg, nie wychodząc z aplikacji → koła stają i prostują się po ok. 1 s. Po ponownym połączeniu E-STOP jest włączony; zwolnienie przytrzymaniem. Wyłączenie hotspotu nie nadaje się do tego testu: otwarcie ustawień albo Centrum sterowania od razu wysyła moc 0.
9. Zapiszcie w sekcji 12 kontekstu, czy strefa martwa drążka i tempo pedałów wymagają zmiany.

**Gotowe, gdy:**

- [ ] auto reaguje na pedały, drążek i E-STOP zgodnie z sekcją 4 kontekstu
- [ ] failsafe zatrzymuje koła po wyjściu poza zasięg, a po ponownym połączeniu E-STOP jest włączony
- [ ] zamknięcie aplikacji w trakcie jazdy zatrzymuje koła
- [ ] sprawdzone, że zworka jest w Fwd/Rev, i zapisane, czy koła stają od razu przy mocy 0
- [ ] uwagi do stałych są w sekcji 12, lista problemów trafiła do Wojtasa i Wojtka

### W6 — Demo Sprintu 2, plan Sprintu 3

**A + B · koniec Sprintu 2**

**Przeniesione do Sprintu 3:** demo i testy na iPhonie. Krok 2 jest gotowy (`context/plan_sprintu_3.md`), a decyzja z kroku 3 jest tam w „Do ustalenia”.

1. Odegrajcie scenariusz demo z sekcji Sprint 2, punkt po punkcie. Co nie działa, przechodzi do Sprintu 3.
2. Rozpiszcie zadania Sprintu 3 w tym samym formacie (cele w harmonogramie planu Sprintu 1: GYRO, kamera, sesje i statystyki, tempomat z auto-stopem, Telemetry, dopracowanie).
3. Zdecydujcie, na czym pokazujecie aplikację na obronie: Expo Go z laptopem obok albo osobny build (kontekst, sekcja 8).

**Gotowe, gdy:**

- [ ] demo odegrane, wyniki zapisane w planie
- [ ] zadania Sprintu 3 są na tablicy z właścicielami

## Sprint 2 — zadania Osoby A (jazda i łączność)

Szczegóły kroków dopisuje Piotrek przy rozpoczęciu zadania. Zachowanie funkcji: sekcje 3, 4 i 7 kontekstu, wygląd: makiety 01–07, skalowanie w poziomie: sekcja 11. Nieodhaczone kryteria A10–A14 sprawdzacie na iPhonie w Sprincie 3 (W6).

### A10 — Ekran jazdy STICK — wygląd (01, 01A)

**A · zależy od: A7, B6**

- Wygląd z makiet 01 i 01A na prototypie z A7, skalowany do szerokości iPhone'a w poziomie (sekcja 11).
- Imię kierowcy (`activeProfile.name`) i czas sesji; kafelek jakości łącza: `SignalBars` + ping w ms (`getPingAvg()`), kolor z nowej funkcji `pingColor(bars)` (4 i 3 kreski: biały, 2: żółty, 1: czerwony). Od 2.17 ping to średnia z 8 ostatnich pomiarów (`PING_AVG_COUNT`, wcześniej 3), a liczba na kafelku odświeża się raz na sekundę (`PING_DISPLAY_MS`).
- Wskaźnik POWER pokazuje dokładnie wysyłaną moc, bez znaku przy jeździe wstecz. Pedał świeci i lekko się pochyla tylko wtedy, gdy kierowca go trzyma (od wersji 2.12; wcześniej świecił pedał w kierunku mocy).
- Miejsce na kamerę z napisem CAMERA OFF (sama kamera — Sprint 3).

**Gotowe, gdy:**

- [x] ekran zgodny z 01 i 01A (sprawdzone na iPhonie, bez zrzutów w PR)
- [x] dalej 20 ramek `drv` na sekundę przy dwóch palcach
- [x] pedał albo drążek puszczony, gdy drugi palec dalej trzyma ekran, przestaje działać od razu: pedał gaśnie i moc spada, `s` wraca do 0 (iPhone 12 Pro, 15 XII)
- [ ] (od 2.17) liczba pingu na kafelku zmienia się najwyżej raz na sekundę

### A11 — CRUISE i E-STOP (02, 03)

**A · zależy od: A10**

- CRUISE wg sekcji 4: włącza się dotknięciem tylko przy mocy > 0 (na wskaźniku co najmniej 1 %); wyłącza się przy CRUISE, naciśnięciu FWD lub REV (od 2.14 trzymany pedał go nie wyłącza), E-STOP, menu (A13), auto-stopie, po ok. 1 s bez telemetrii i (od 2.24) gdy aplikacja schodzi z pierwszego planu. Sam z powrotem się nie włącza. Przy trzymanym REV też się włącza i utrzymuje bieżącą moc — liczy się tylko to, że jest dodatnia.
- E-STOP: włączenie i zwolnienie przytrzymaniem ok. 1 s (od wersji 2.12; wcześniej włączenie w chwili dotknięcia); w trakcie przytrzymania czerwone wypełnienie przy włączaniu rośnie od lewej, a przy zwalnianiu maleje od prawej (od 2.14), stan przycisku z telemetrii `es` (subskrypcja `onTelemetry` wprost, nie przez kontekst). Przy włączonym E-STOP pedały nie działają — także pedał trzymany w chwili włączenia, więc po zwolnieniu trzeba go nacisnąć ponownie. Skręt, HORN i LED działają dalej.
- Auto-stop: dopóki telemetria ma `as` = 1, aplikacja zamiast mocy dodatniej wysyła 0 i wyłącza tempomat; REV działa (sekcja 4 kontekstu). Od 2.24 trzymany FWD jest przy tym puszczany i trzeba go nacisnąć ponownie.
- Od 2.24 zejście aplikacji z pierwszego planu (Centrum sterowania, zminimalizowanie, blokada ekranu) działa jak otwarcie menu: moc 0, koła prosto, tempomat wyłączony (`AppState` i `releaseControls()`).
- Ok. 1 s bez telemetrii (`getStatus() === 'offline'`): moc 0 i tempomat wyłączony — także gdy `drv` dochodzi do auta, a telemetria nie wraca (sekcja 3 kontekstu).
- Zasady mocy i tempomatu w czystych funkcjach `driveStep` i `toggleCruise` (`src/drive/driveStep.ts`) z testami.

**Gotowe, gdy:**

- [x] stany 02 i 03 zgodne z makietami (sprawdzone na iPhonie, bez zrzutów w PR)
- [x] tempomat wyłącza każde z: CRUISE, FWD, REV, E-STOP, klawisz `a` w symulatorze, klawisz `p` w symulatorze (po ok. 1 s)
- [x] po `a` przy włączonym tempomacie: tempomat wyłączony, moc 0, a po naciśnięciu FWD log symulatora pokazuje `g` > 0 (blokada zdjęta)
- [x] krótkie dotknięcie E-STOP nic nie wysyła; przytrzymanie ok. 1 s wysyła `act estop` z `on: 1`, a przy włączonym E-STOP — z `on: 0`
- [x] (od 2.14) przytrzymanie E-STOP: przy włączaniu wypełnienie rośnie od lewej do prawej, przy zwalnianiu maleje od prawej do lewej; puszczenie przed czasem przywraca poprzedni stan; po przełączeniu przycisk nie miga, także przy szybkim ponownym naciśnięciu
- [x] (od 2.14) przy trzymanym FWD działa ☰, a CRUISE włącza tempomat, który zostaje po puszczeniu FWD; ponowne naciśnięcie FWD go wyłącza
- [x] po zerwaniu połączenia klawiszem `k` w symulatorze i ponownym połączeniu przycisk E-STOP ma stan z `es`: zerwanie w trakcie jazdy → włączony, na postoju → wyłączony, E-STOP włączony przed zerwaniem → dalej włączony
- [ ] (od 2.17) REV przy jeździe do przodu hamuje do 0 i zostaje na 0, ponowne naciśnięcie REV jedzie wstecz; to samo z FWD przy jeździe wstecz
- [ ] (od 2.24) Centrum sterowania otwarte przy włączonym CRUISE: log symulatora pokazuje `g=0 s=0 c=0`, a po jego zamknięciu auto dalej stoi
- [x] (od 2.24, bez telefonu) klawisz `a` przy trzymanym FWD: moc zostaje na 0, dopóki FWD nie zostanie naciśnięty ponownie; trzymany REV działa dalej

### A12 — HORN, LED, początek i koniec sesji

**A · zależy od: A10**

- HORN → `act horn`; LED → `setLed()`. Od 2.17 przyciski mają ikony zamiast napisów: głośnik (HORN) i żarówka (LED, z promieniami tylko przy włączonym podświetleniu; żarówka stoi zawsze w tym samym miejscu).
- Wygląd wciśnięcia: HORN świeci na żółto (obwódka i ikona, `colors.accent`) tylko na czas wciśnięcia; LED świeci tak samo od kliknięcia do ponownego kliknięcia (stan przycisku LED).
- Po wejściu na ekran stan domyślny (moc 0, koła prosto, CRUISE wyłączony, LED wyłączone) wysłany do auta. E-STOP-u aplikacja wtedy nie wysyła — przycisk ma stan z `es` (od 2.15; wcześniej wysyłała E-STOP wyłączony).
- Koniec sesji (wyjście przez menu): `drv` z mocą 0 i skrętem 0, wyłączony tempomat, `setLed(0)`, dopiero potem koniec ramek. Ostatnia ramka z mocą 0 jest konieczna: bez niej firmware po ok. 1 s bez `drv` mógłby uznać, że auto zgubiło łącze w trakcie jazdy, i włączyć E-STOP (sekcja 6 kontekstu). QUIT w CONNECTION LOST kończy sesję tak samo, ale bez otwartego połączenia nic nie wychodzi.

**Gotowe, gdy:**

- [x] symulator pokazuje `act horn`, `act led` (`on: 1` i `on: 0`), a przy wyjściu ramki `drv` przestają przychodzić po ostatniej z zerami
- [x] HORN i LED działają przy trzymanym FWD
- [x] (od 2.15) E-STOP włączony przed wyjściem z ekranu jest po ponownym wejściu dalej włączony

### A13 — Menu w trakcie jazdy (07)

**A · zależy od: A10, B7**

- Menu nałożone na ekran jazdy z `MENU_ITEMS` (B7) i przyciskiem BACK TO DRIVING.
- Otwarcie: moc 0 natychmiast, koła prosto, tempomat wyłączony; E-STOP i LED bez zmian; ramki `drv` z zerami lecą dalej (sesja trwa).
- Wybór innego ekranu kończy sesję jak w A12.
- Menu zamykają BACK TO DRIVING, ✕ i dotknięcie przyciemnionego tła, jak w menu 09.
- `src/components/drive/DriveMenu.tsx` to zwykły element w `drive.tsx`, a nie ekran `/menu`: ekran jazdy po zejściu z pierwszego planu włącza pion, więc osobny ekran obróciłby telefon.
- Przy otwartym menu drążek i pedały są ignorowane (`controlsLocked()`), nawet gdy palec został na ekranie.
- Przyciski i tło menu używają `useManualGesture` (`TouchButton`), a nie `Pressable`, który nie reaguje, gdy drugi palec leży na pedale (kontekst, „Pułapki iOS”). Działają przy puszczeniu palca, także gdy palec zjechał z przycisku — tak jak ☰.

**Gotowe, gdy:**

- [ ] stan 07 zgodny z makietą; po BACK TO DRIVING moc 0 i działający drążek
- [ ] przyciski menu reagują też, gdy drugi palec dalej trzyma pedał
- [ ] wybór HOME i LIGHT & SOUND: ekran wraca do pionu, a na Light & sound podświetlenie się świeci
- [x] (bez telefonu, symulator) otwarcie menu przy trzymanym FWD i drążku: ramki `drv` z `g` = 0, `s` = 0 i `c` = 0 lecą dalej

### A14 — CONNECTION LOST (06)

**A · zależy od: A10**

- Po ok. 1 s bez telemetrii łącze jest utracone: od razu moc 0, kafelek łącza czerwony, „— MS”, kreski zgaszone. Po kolejnych 3 s (`LOST_DIALOG_DELAY_MS`, razem ok. 4 s) pojawia się `Dialog` CONNECTION LOST z RETRY (`retryNow()`) i QUIT (koniec sesji, Home), a ekran pod spodem zastyga. Okienko przykrywa też otwarte menu.
- Opóźnienie jest po to, żeby okienko nie migało przy krótkich przerwach, które aplikacja naprawia sama. Czas w tle się nie liczy: po powrocie aplikacji 3 s biegną od nowa.
- Aplikacja i tak sama łączy się od nowa co ok. 3 s (`dropDeadSocket()`, plan Sprintu 1, A3, krok 12); RETRY robi to od razu. Próby trwają także przy widocznym okienku. Znika ono dopiero, gdy wróci telemetria, a nie po samym otwarciu połączenia.
- Po odzyskaniu połączenia: moc 0, LED jak przed utratą, E-STOP ze stanu `es` — aplikacja go nie wysyła, a po utracie łącza w trakcie jazdy firmware włącza go sam (sekcja 3 kontekstu). Sesja trwa.
- W chwili utraty łącza `releaseControls()` puszcza pedał, prostuje koła, wyłącza tempomat i przerywa przytrzymanie E-STOP. Bez tego pedał trzymany przez całą przerwę ruszyłby autem zaraz po odzyskaniu łącza.
- Okienko zamyka tylko QUIT albo powrót łącza. Dotknięcie przyciemnionego tła lekko nim potrząsa — we wszystkich okienkach z `Dialog`, więc także NO CONNECTION (19) i usuwanie profilu (11B).
- QUIT i RETRY mają `pressRetentionOffset={1000}`, żeby ruch drugiego palca nie anulował naciśnięcia (kontekst, „Pułapki iOS”).
- Kiedy widać okienko: po `p` po ok. 4 s, po zatrzymaniu symulatora (Ctrl+C) po ok. 3 s, a po `k` wcale, bo aplikacja łączy się ponownie po ok. 1 s. Po `p` i QUIT symulator dostaje jeszcze ramkę z zerami i `act led` z `on: 0`, bo połączenie jest wtedy otwarte.

**Gotowe, gdy:**

- [ ] klawisz `p` w symulatorze pokazuje okienko po ok. 4 s, a ponowne `p` je chowa
- [ ] klawisz `k` okienka nie pokazuje: kafelek łącza na chwilę robi się czerwony i wraca
- [ ] stan 06 zgodny z makietą
- [ ] dotknięcie tła potrząsa okienkiem, a dotknięcie samego okienka nie; QUIT i RETRY reagują też, gdy drugi palec trzyma pedał i się po nim przesuwa
- [ ] po QUIT okienko znika, a Home jest w pionie i reaguje na dotyk
- [x] (bez telefonu, symulator) po przerwie z trzymanym FWD moc zostaje 0, tempomat nie wraca, podświetlenie zapala się znowu, a zegar idzie dalej
- [x] (bez telefonu, symulator) okienko pojawia się przy otwartym menu, a po powrocie łącza menu zostaje otwarte

## Sprint 2 — zadania Osoby B (profile i ustawienia)

Wspólne zasady dla ekranów ustawień (sekcja 7 kontekstu):

- **Autozapis, bez SAVE.** Każda zmiana idzie przez `update(activeProfile.id, changes)` z `useProfiles()` — zapisuje w SQLite i woła `syncActiveProfile()`, więc auto dostaje `cfg` od razu, gdy jest połączenie.
- **Suwaki** zapisują po puszczeniu palca, nie przy każdym ruchu.
- **Bez połączenia** zmiana też się zapisuje, bez żadnego okienka (wyjątek: TEST HORN → 19).
- Ekrany składają się z komponentów B6 i B11, kolory i czcionki tylko z `theme.ts` i `Typography`.
- **Łączność:** `send()` i `onTelemetry()` importujecie wprost z `src/connection/connection.ts` (kontrakt w planie Sprintu 1), `setLed()` z `src/connection/sync.ts`.

### B11 — Komponenty ustawień

**B · zależy od: B6 · na start sprintu**

**Po co:** ekrany 10–18 powtarzają te same klocki. Zrobione raz i pokazane na `/dev` — ekrany B12–B16 tylko je składają.

| Komponent | Gdzie |
|---|---|
| `SegmentedSlider({ value, min, max, step, onChangeEnd })` — suwak segmentowy z wartością | 13 (POWER LIMIT, AUTO-STOP), 14 (jasność, VOLUME), 18 (VOLUME) |
| `Toggle({ options, value, onChange })` — przełącznik dwóch wartości (OFF/ON, STICK/GYRO) | 13 |
| `ListRow({ label, selected, onPress, right })` — wiersz listy z zaznaczeniem | 14 (dźwięki klaksonu), 18 (stacje) |
| `ColorPicker({ colors, value, onChange })` — 7 próbników z `underglowColors` | 14 |
| `FormDialog({ visible, title, onClose, children })` — okno formularza: czarne tło, ramka 1,5, żółta pochylona kreska, ✕, ścięty róg 18 (`CutCornerView`) | 11, 11A |

**Wskazówki:**

- Suwak: wartość w trakcie przesuwania trzymaj w stanie lokalnym, a `onChangeEnd` wołaj dopiero po puszczeniu palca (sekcja 7). Dotyk obsługują gesty `react-native-gesture-handler`, nie `onResponder…` (od wersji 2.13, sekcja 8 kontekstu, „Pułapki iOS”).
- `FormDialog` na bazie `Modal` jak `Dialog` z B6; pole tekstowe w środku ma `maxLength={MAX_NAME_LENGTH}`.
- Kafelek statystyki (15) zostaje na Sprint 3 razem z ekranem Telemetry.

**Gotowe, gdy:**

- [x] każdy komponent jest na `/dev` we wszystkich stanach, obok zrzutu z makiety
- [x] suwak oddaje wartość dopiero po puszczeniu palca
- [x] komponenty używają tylko `theme.ts` i `Typography`

### B12 — Ekran Driver profiles (10, 10A)

**B · zależy od: B5, B11**

1. `src/app/profiles.tsx`: `ScreenHeader` DRIVER PROFILES, lista kart z `profiles` z `useProfiles()`.
2. Karta: kwadracik w kolorze `ledColor` przed nazwą; ołówek (edycja nazwy, B13) i kosz (usuwanie, B13). Karta aktywnego profilu ma dodatkowo LIMIT, HORN i znacznik ACTIVE i nie ma kosza.
3. Dotknięcie karty ją zaznacza (10A). Na dole „USE THIS PROFILE” → `activate(id)`; przycisk nie pojawia się, gdy zaznaczony jest profil już aktywny. „+ NEW PROFILE” to kafelek na końcu listy, widoczny zawsze, także przy zaznaczeniu (makiety 10 i 10A).
4. Lista przewija się, gdy profili jest więcej niż mieści ekran.

**Gotowe, gdy:**

- [x] stany 10 i 10A zgodne z makietami (profile z makiet z `/dev`)
- [x] po USE THIS PROFILE karta ma ACTIVE, Home pokazuje nowy profil, symulator wypisuje `cfg`
- [x] aktywny profil nie ma kosza

### B13 — Okna profili (11, 11A, 11B)

**B · zależy od: B12**

1. **11 New profile:** `FormDialog` z pustym polem nazwy i CREATE → `create(name)`. Nowy profil dostaje wartości domyślne (robi to już `createProfile`).
2. **11A Edit profile:** to samo okno z wypełnioną nazwą i SAVE → `rename(id, name)`. Zmienia tylko nazwę.
3. CREATE / SAVE są nieaktywne, gdy `isNameValid(name, profiles, excludeId)` zwraca `false` — bez dodatkowego komunikatu. Przy edycji `excludeId` = id edytowanego profilu, więc własną nazwę można zostawić.
4. **11B Delete profile:** `Dialog` „DELETE <NAZWA>'S PROFILE?” z CANCEL (outline) i DELETE (danger) → `remove(id)`.

**Gotowe, gdy:**

- [x] spacje na początku i końcu nazwy są obcinane, nie da się wpisać więcej niż 12 znaków
- [x] duplikat (także `maja` przy istniejącym `MAJA`) blokuje CREATE / SAVE
- [x] stany 11, 11A i 11B zgodne z makietami

### B14 — Ekran Drive settings (13)

**B · zależy od: B11**

1. `src/app/drive-settings.tsx`: STEERING MODE (`Toggle` STICK / GYRO), POWER LIMIT (suwak 0–100 %), AUTO-STOP (suwak 0–100 cm; bez dopisku o tempomacie, jak w makiecie — od 2.18), BLINKERS (`Toggle` OFF / ON), CAMERA (`Toggle` OFF / ON).
2. Każda zmiana → `update(activeProfile.id, { … })`. Bez SAVE.

GYRO i kamera to Sprint 3 — tu przełączniki tylko zapisują ustawienie.

**Gotowe, gdy:**

- [x] stan 13 zgodny z makietą
- [x] zmiana od razu widoczna na Home (STEERING, POWER LIMIT) i w symulatorze (`cfg`)
- [x] bez symulatora zmiana się zapisuje, a po jego włączeniu auto dostaje aktualne ustawienia

### B15 — Ekran Light & sound (14, 19)

**B · zależy od: B11**

1. `src/app/light-sound.tsx`: UNDERGLOW — `ColorPicker` i suwak jasności; HORN — lista 6 dźwięków (01 BEEP … 06 SIREN, `ListRow`); VOLUME (suwak 0–30); na dole `PrimaryButton` TEST HORN z ikoną głośnika.
2. Podgląd podświetlenia: po wejściu na ekran `setLed(1)`, po wyjściu `setLed(0)`. Użyj `useFocusEffect` z expo-router — ekran pod menu zostaje zamontowany, więc samo `useEffect` nie wyłapie wyjścia.
3. Wybór dźwięku zapisuje się od razu (`update`), więc TEST HORN wysyła samo `{ t: 'act', a: 'horn' }` przez `send()`.
4. Gdy `send()` zwróci `false` (brak połączenia) → `Dialog` NO CONNECTION z kwadracikiem i CLOSE (19).

**Gotowe, gdy:**

- [x] stany 14 i 19 zgodne z makietami
- [x] symulator: `act led` z `on: 1` po wejściu, z `on: 0` po wyjściu (także przez menu)
- [x] TEST HORN → `act horn` w symulatorze; bez symulatora → okienko 19
- [x] VOLUME pokazuje tę samą wartość co na ekranie Radio

### B16 — Ekran Radio (18, 18A)

**B · zależy od: B11**

1. `src/app/radio.tsx`: NOW PLAYING, VOLUME (suwak 0–30, to samo pole `volume` co na 14), lista: OFF i 5 stacji (`ListRow`).
2. Dotknięcie wiersza → `update(activeProfile.id, { radio: n })` (0 = OFF). `syncActiveProfile()` wysyła wtedy `act radio`. Bez połączenia tylko zapis, bez komunikatu.
3. NOW PLAYING i ikonka korektora przy stacji, która **faktycznie gra** — z `r` w telemetrii, nie z zaznaczenia. Przy `r` = 0 albo bez połączenia NOW PLAYING „—” (18A).

**Gotowe, gdy:**

- [x] stany 18 i 18A zgodne z makietami
- [x] wybór stacji → `act radio` w symulatorze, NOW PLAYING się zmienia
- [x] klawisz `r` w symulatorze zmienia NOW PLAYING i korektor bez dotykania telefonu

### B17 — Testy jednostkowe reguł nazwy profilu (może poczekać)

**B · zależy od: B13**

1. `src/db/profiles.test.ts` (Jest, jak w A8 — `npm test`) dla `normalizeName` i `isNameValid`.
2. Przypadki: pusta nazwa, same spacje, 12 i 13 znaków, spacje na brzegach, zamiana na wielkie litery, duplikat innej wielkości liter, własna nazwa przy edycji (`excludeId`).

**Gotowe, gdy:**

- [x] `npm test` przechodzi, wszystkie przypadki z punktu 2 są pokryte

## Czego potrzebujecie od Wojtasa i Wojtka w Sprincie 2

Z tabeli w planie Sprintu 1, wiersze „2”:

| Co firmware ma umieć | Do czego w aplikacji |
|---|---|
| ESP32 w hotspocie, stały IP `172.20.10.13`, `WiFi.setSleep(false)`, `/ws`: `hello`, `tel`, `pong` | W3 |
| `drv`: PWM ESC i serwa, failsafe po ok. 1 s (gdy ostatnie `g` ≠ 0, włącza też E-STOP — protokół v1.1); E-STOP z zatrzaskiem i `es`; `limit` z `cfg`; samodzielny powrót do hotspotu | W5, A11 na aucie |
| `act led`, zamykanie połączenia po 1 s ciszy i gaszenie taśmy; `blk` z `cfg`; kierunkowskazy, światła automatyczne | A12, B14 na aucie |
| DFPlayer: `act horn`, `act radio`, `r` w telemetrii; `cfg`: `vol`, `horn`, `led`, `bri`; zapis do NVS z opóźnieniem | B15, B16 na aucie |

Dopóki firmware tego nie ma, wszystkie zadania A i B sprawdzacie na symulatorze (A2).

## Zmiany w tej wersji

### 2.25 (2 I) — Sprint 2 zamknięty

- **W3, W5 i W6 przeniesione do Sprintu 3** razem z nieodhaczonymi kryteriami A10–A14 (test na iPhonie): statusy w tabeli zadań, dopiski w opisach zadań i w „W skrócie”.
- **B11–B17:** kryteria odhaczone, bo zadania były już gotowe.
- **„Do ustalenia”:** protokół v1.1 potwierdzony przez Wojtasa i Wojtka, została wartość `HARD_CAP_PCT`.
- **Kontekst v2.73:** sekcje 0, 1, 4, 6, 8 i 9.

### 2.24 (1 I) — poprawki po przeglądzie kodu i dokumentacji

- **A14, zmiana:** okienko CONNECTION LOST pojawia się 3 s po utracie łącza (ok. 4 s od ostatniej telemetrii), a nie od razu. Powód: migało przy krótkich przerwach, które aplikacja naprawia sama. Moc 0 i czerwony kafelek łącza są dalej od razu, po ok. 1 s.
- **A11:** zejście aplikacji z pierwszego planu zeruje moc i wyłącza tempomat (wcześniej przy otwartym Centrum sterowania auto jechało dalej na tempomacie); po auto-stopie trzymany FWD trzeba nacisnąć ponownie (wcześniej auto ruszało znowu na przeszkodę, już bez auto-stopu).
- **A13 i A14:** przyciski menu, QUIT i RETRY działają, gdy drugi palec leży na pedale.
- **W5:** pełny warunek dla firmware, failsafe sprawdzany przez wyjście poza zasięg z włączonym CRUISE, a zamknięcie aplikacji osobno. Dwa nowe kroki: zworka regulatora i hamowanie przy mocy 0.
- **„Do ustalenia” i tabela dla firmware:** lista rzeczy do potwierdzenia z protokołem v1.1, a E-STOP, `limit` i powrót do hotspotu potrzebne już w W5. **W6:** decyzja, na czym pokazać aplikację na obronie.
- **Symulator:** failsafe zeruje też `c`, a nowe połączenie zaczyna ze zgaszonym podświetleniem.
- Kod aplikacji: PR #108. Sprawdzone bez telefonu (prawdziwy `drive.tsx` uruchomiony w Node); test na iPhonie razem z A13 i A14.
- **Kontekst v2.72:** sekcje 3, 4, 6, 7, 8, 9, 11 i 12.

### 2.23 (1 I) — A13 i A14 w kodzie, bez testu na iPhonie

- **A13 i A14:** status w tabeli zadań, dopisane szczegóły i kryteria. Logika sprawdzona z symulatorem bez telefonu (prawdziwy `drive.tsx` uruchomiony w Node, dotyk ze skryptu); wygląd, dotyk, drżenie i QUIT czekają na test na iPhonie. Na ten sam test czeka ponowne łączenie z wersji 2.22.
- **Decyzje:** dotknięcie tła zamyka menu w trakcie jazdy (jak w 09), a okienkiem CONNECTION LOST tylko potrząsa.
- **Pliki Jagody:** `Dialog` drży po dotknięciu tła (także w 11B i 19), `PrimaryButton` eksportuje `Chevron`, w `theme.ts` nowy kolor `dangerOff`.
- **A12:** opis QUIT — kończy sesję tak samo, ale bez otwartego połączenia nic nie wychodzi.
- **Kontekst v2.71:** sekcje 1, 3, 4, 7, 8, 11 i 12.

### 2.22 (1 I) — porzucanie martwego połączenia po 3 s

- **A14:** aplikacja sama łączy się od nowa co ok. 3 s, a RETRY robi to od razu; okienko znika dopiero po powrocie telemetrii.
- **W3:** krok 5 sprawdza też odcięcie zasilania ESP32 (plan Sprintu 1 w wersji 1.39).
- **Kontekst v2.70:** sekcje 3, 8 i 12 — porzucanie połączenia po ok. 3 s ciszy (`TEL_DEAD_MS`).

### 2.21 (24 XII) — B17 gotowe

- **B17 gotowe:** status w tabeli zadań. `src/db/profiles.test.ts` — 20 testów `normalizeName` i `isNameValid` (wszystkie przypadki z punktu 2 opisu B17, a do tego spacja w środku nazwy, 12 znaków ze spacjami na brzegach, duplikat ze spacjami i nazwa innego profilu przy edycji) oraz `MAX_NAME_LENGTH` = 12. Testują same czyste funkcje, bez bazy; `jest-expo` radzi sobie z importem `expo-sqlite` bez mocków. `npm test`: 5 plików, 70 testów.
- **Kontekst v2.68:** w sekcji 8 („Stan prac aplikacji — Sprint 2”) B17 jako gotowe.

### 2.20 (24 XII) — B16 gotowe

- **B16 gotowe** (test na iPhonie z symulatorem): status w tabeli zadań. `src/app/radio.tsx` jak makiety 18 i 18A — panel z żółtą kreską (NOW PLAYING, VOLUME 0–30 — to samo pole `volume` co na 14), lista STATIONS: OFF i 5 stacji (`ListRow`). Dotknięcie → `update(activeProfile.id, { radio: n })`, `act radio` wysyła `sync.ts` przy najbliższej ramce `tel`. NOW PLAYING i `EqualizerIcon` z `r` w telemetrii (subskrypcja `onTelemetry`); bez połączenia „—”, także gdy ostatnie `r` było różne od 0.
- **B11, `ListRow`:** zaznaczony wiersz OFF ma żółty napis (18A), zaznaczona stacja — biały.
- **Uwaga do testu:** bez symulatora wybór stacji tylko zapisuje się w profilu, a NOW PLAYING zostaje „—” — tak ma być (gra tylko auto).
- **Kontekst v2.67:** w sekcji 8 („Stan prac aplikacji — Sprint 2”) B16 jako gotowe.

### 2.19 (24 XII) — B15 gotowe

- **B15 gotowe** (test na iPhonie z symulatorem): status w tabeli zadań. `src/app/light-sound.tsx` jak makiety 14 i 19 — panel z UNDERGLOW (`ColorPicker`), BRIGHTNESS (segmenty w kolorze wybranego podświetlenia, bez podziałki), HORN (6 dźwięków, `ListRow` `sound`) i VOLUME, na dole TEST HORN. Każda zmiana od razu przez `update(activeProfile.id, …)`. Podgląd: `setLed(1)` / `setLed(0)` w `useFocusEffect` — otwarcie menu też gasi taśmę, a zamknięcie menu zapala ją z powrotem. TEST HORN wysyła `act horn`, a gdy `send()` zwróci `false`, pokazuje `Dialog` NO CONNECTION (19).
- **Lista dźwięków:** przewija się we własnym okienku (232, na niższym ekranie mniej, żeby TEST HORN się zmieścił) z paskiem przewijania widocznym zawsze, jak w makiecie 14.
- **B11, `SegmentedSlider`:** nowy prop `showScale` (domyślnie `true`) — BRIGHTNESS z 14 nie ma podziałki min / max.
- **Dźwięk:** gra tylko auto (DFPlayer); z symulatorem TEST HORN sprawdzamy po `act horn` w terminalu.
- **Kontekst v2.66:** w sekcji 4 podgląd podświetlenia przy otwartym menu, w sekcji 8 („Stan prac aplikacji — Sprint 2”) B15 jako gotowe.

### 2.18 (24 XII) — B14 gotowe

- **B14 gotowe** (test na iPhonie z symulatorem): status w tabeli zadań. `src/app/drive-settings.tsx` jak makieta 13 — STEERING MODE (`Toggle` `large`), POWER LIMIT i AUTO-STOP (`SegmentedSlider` `large`, krok 5), BLINKERS i CAMERA (`Toggle`); każda zmiana od razu przez `update(activeProfile.id, …)`, suwaki po puszczeniu palca. Bez dopisku pod AUTO-STOP — jak w makiecie 13 (odstępstwo od punktu 1 opisu B14).
- **Kontekst v2.65:** w sekcji 8 („Stan prac aplikacji — Sprint 2”) B13 i B14 jako gotowe.

### 2.17 (20 XII) — ikony HORN i LED, hamowanie przeciwnym pedałem, ping, makiety w PDF

- **Makiety w PDF:** `context/WebCar.pdf` zamiast pliku HTML, spis stron i odstępstwa w sekcji 11 kontekstu (v2.63). Plan Sprintu 1 w wersji 1.38: ścieżka makiet.
- **A12, ikony:** HORN i LED mają ikony głośnika i żarówki zamiast napisów (`RoundButton` z propem `icon`). Żarówka ma promienie tylko przy włączonym LED i stoi zawsze w tym samym miejscu — makieta przesuwa ją przy wyłączonym LED, przez co ikona skakała przy przełączaniu.
- **✕ w menu (09) i w `FormDialog` (11, 11A):** dwie skrzyżowane kreski 26×3, tej samej wielkości i grubości co hamburger w `MenuButton`, zamiast znaku ✕ z czcionki (był za mały). Dotyczy B7 i B11.
- **Hamowanie przeciwnym pedałem, zmiana:** naciśnięcie pedału przeciwnego do kierunku jazdy tylko hamuje do 0 i zostaje na 0, nawet gdy pedał jest dalej trzymany; żeby jechać w drugą stronę, trzeba go puścić i nacisnąć ponownie. Wcześniej trzymany REV po zahamowaniu od razu ruszał wstecz. `isBrakePress` i akcja `'BRAKE'` w `src/drive/pedals.ts`, testy zmienione. Nowe kryterium w A11.
- **Ping:** średnia z 8 ostatnich pomiarów (ok. 2 s) zamiast 3, liczba na ekranie jazdy odświeżana raz na sekundę — przy symulatorze skakała między ok. 20 a 40 ms, a kreski między 4 i 3. Nowe kryterium w A10.
- **A11:** kryteria „(od 2.14)” sprawdzone na iPhonie.
- **B13 gotowe** (PR #92, issue #70 zamknięte) — status w tabeli zadań.
- **Kontekst v2.64:** sekcje 3, 4 i 12.

### 2.16 (20 XII) — A12 gotowe

- **A12 gotowe:** test na iPhonie 12 Pro z symulatorem, wszystkie kryteria spełnione (status w tabeli zadań).
- **Kontekst v2.62:** sekcja 8.

### 2.15 (20 XII) — A12: HORN i LED, E-STOP po wejściu na ekran jazdy

- **A12 w toku** (kod gotowy, test na telefonie): HORN → `act horn` (jedno odtworzenie dźwięku na dotknięcie), LED → `setLed()`; oba na `useManualGesture`, jak CRUISE, żeby działały przy trzymanym pedale. `RoundButton` z propem `lit`: obwódka i napis `colors.accent`, tło `colors.accentDeep` (w makiecie `#181410`, którego nie ma w `theme.ts`). Po wejściu `setLed(0)`, przy wyjściu ramka `drv` z zerami, potem `setLed(0)`.
- **E-STOP po wejściu na ekran jazdy, zmiana:** aplikacja nie wysyła E-STOP wyłączonego, przycisk pokazuje stan z `es`. Powód: po utracie łącza w trakcie jazdy, QUIT i ponownym wejściu wysłanie zwolnienia zwolniłoby zatrzask z failsafe bez wiedzy kierowcy. Teraz po wejściu działa to tak samo jak po odzyskaniu połączenia (A14).
- **A12:** dwa nowe kryteria (HORN i LED przy trzymanym FWD, E-STOP po ponownym wejściu).
- **Kontekst v2.61:** sekcje 1, 3 i 8.

### 2.14 (19 XII) — poprawki ekranu jazdy po jeździe z symulatorem

- **E-STOP:** ciemne tło i czerwone wypełnienie o szerokości `level` (0–1, Reanimated): wyłączony 0, włączony 1. Przytrzymanie przy włączaniu animuje 0 → 1 (od lewej do prawej), przy zwalnianiu 1 → 0 (od prawej do lewej); puszczenie przed czasem wraca do stanu z `es`. Po przełączeniu aplikacja czeka na potwierdzenie `es` (najdłużej 0,5 s; w tym czasie nowe przytrzymanie nic nie robi), potem wypełnienie odpowiada `es`. Pierwsza wersja z kolorem wypełnienia zależnym od kierunku przy szybkim ponownym naciśnięciu pokazywała od razu pełny przycisk. Gest: `useManualGesture` z licznikiem `ESTOP_HOLD_MS` zamiast `useLongPressGesture`, przesunięcie palca nie przerywa przytrzymania.
- **CRUISE i ☰ przy trzymanym pedale:** nie reagowały. CRUISE (`useTapGesture`) i ☰ (`Pressable`) przepięte na `useManualGesture`, jak pedały; przyczyna niepotwierdzona. CRUISE przełącza się w chwili dotknięcia, ☰ działa po puszczeniu palca (także gdy palec zjechał z przycisku).
- **CRUISE, zmiana:** tempomat wyłącza naciśnięcie FWD lub REV (`pressPedal`), a nie trzymanie pedału — wcześniej `driveStep` wyłączał go w następnej ramce, gdy pedał był trzymany, więc CRUISE przy trzymanym FWD tylko mignął. Teraz: trzymasz FWD, dotykasz CRUISE, puszczasz FWD — moc zostaje. Testy `driveStep` zmienione.
- **Moc:** zwalnianie 100 → 0 w 5 s zamiast 6 s (`DECEL_100_0_MS`), hamowanie w 2 s zamiast 3 s (`BRAKE_100_0_MS`).
- **A11:** dwa nowe kryteria do sprawdzenia na telefonie. **A12:** wygląd wciśnięcia HORN i LED.
- **Hotspot:** nazwa sieci `Jagoda` (nazwa iPhone'a) w sekcji 3 kontekstu.
- **Kontekst v2.60:** sekcje 3, 4, 8 i 12.

### 2.13 (15 XII) — suwak na gestach `react-native-gesture-handler`

- **B11, poprawka `SegmentedSlider`:** na iPhonie (iOS 26) suwak przeciągany w poziomie z lekkim zjazdem w dół wracał do starej wartości, a cały ekran zaczynał się przesuwać jak przy cofaniu. Przyczyna: od iOS 26 gest wstecz działa z całej szerokości ekranu (`fullScreenGestureEnabled` domyślnie `true`), a suwak obsługiwał dotyk przez `onResponder…` z React Native, z którym gesty iOS się nie liczą — `onResponderTerminationRequest={() => false}` ich nie zatrzymuje. To samo dotyczyło przewijania strony (2.9).
- **Teraz:** `usePanGesture` z `activeOffsetX: [-8, 8]` (przesuwanie zaczyna się po 8 pt w poziomie) i `failOffsetY: [-8, 8]` (wcześniejszy ruch w pionie oddaje gest przewijaniu) oraz `useTapGesture` (dotknięcie toru ustawia wartość), połączone `useCompetingGestures`. Progi działają tylko przed aktywacją, więc zjazd palcem w trakcie przesuwania go nie przerywa. `onDeactivate` z `canceled` — przerwany gest przywraca starą wartość bez `onChangeEnd`. Pozycja z `e.x` (od lewej krawędzi toru), bez liczenia `trackLeft`. Sprawdzone na iPhonie 12 Pro na `/dev`.
- **Odrzucone:** wyłączenie gestu wstecz z całego ekranu (`fullScreenGestureEnabled: false`) na ekranach z suwakami — prostsze, ale niespójne z resztą iOS 26, do pamiętania przy każdym nowym ekranie i bez wpływu na przewijanie.
- **Kontekst v2.59:** sekcja 8 („Pułapki iOS”, B11 w stanie prac).

### 2.12 (15 XII) — test A10 i A11 na telefonie, A11 gotowe

- **Test A10 i A11 na iPhonie 12 Pro z symulatorem.** Po poprawkach niżej wszystkie kryteria A10 i A11 spełnione — **A11 gotowe** (status w tabeli zadań). Kryteria wyglądu (01, 01A, 02, 03) bez zrzutów w PR — zgodność z makietami sprawdzona na iPhonie.
- **E-STOP, zmiana:** włącza się, tak jak zwalnia, przytrzymaniem ok. 1 s (`ESTOP_HOLD_MS`); krótkie dotknięcie nic nie robi. Powód: żeby nikt nie włączył E-STOP przypadkiem. Koszt: w nagłej sytuacji E-STOP zadziała dopiero po ok. 1 s. W `drive.tsx` jedna funkcja `toggleEstop` w `onActivate` gestu przytrzymania zamiast `engageEstop` w `onBegin` i `releaseEstopIfWasOn`. Kryterium A11 o E-STOP przepisane.
- **Napis E-STOP:** po włączeniu już się nie przesuwa — margines 16 z obu stron. Przesunięcie o 6 pt z 2.11 źle wyglądało na telefonie.
- **Pedały:** świecą (żółta ramka, napis i kropki) i lekko się pochylają (`perspective` i `rotateX` 5°, `transformOrigin: 'bottom'`) tylko pod palcem — stan `activePedal` obok `pedalRef`, w `Pedal` prop `pressed` zamiast `lit`. Wcześniej FWD świecił przy mocy > 0, więc także po puszczeniu, dopóki moc nie spadła do 0.
- **Kropki na pedałach:** zwykłe kółka SVG w siatce co 14 pt, wyśrodkowanej w pedale, zamiast `<Pattern>` z `react-native-svg`, który na iPhonie wypełniał tylko lewą górną część pedału (przyczyna nieznana).
- **Wskaźnik POWER:** liczba była za nisko, a „%” poza ekranem. Wiersz `Heading` bez `lineHeight` ma 1,574 × rozmiar czcionki, a w makiecie liczba ma `line-height` 0,82, a „%” 1. Funkcja `lineBox` w `PowerGauge.tsx` wyrównuje to ujemnym `marginVertical` (sekcja 11 kontekstu). Sam `lineHeight` nie wystarczy: mniejszy od naturalnej wysokości wiersza na iOS nie centruje tekstu (sprawdzone w źródle React Native 0.88).
- **Gesty pedałów i drążka:** `useManualGesture` ze zdarzeniami dotyku zamiast `usePanGesture`. Błąd: pedał naciśnięty bez ruchu i puszczony, gdy drugi palec trzymał drążek, był dalej wciśnięty (auto dostawało moc), dopóki drugi palec trzymał drążek, bo `onFinalize` nieaktywnego gestu `Pan` nie przyszło przy puszczeniu; drążek miał ten sam gest. Nowe kryterium w A10, szczegóły w sekcji 8 kontekstu („Pułapki iOS”).
- **Kontekst v2.58:** sekcje 1, 4, 8, 11 i 12. **Plan Sprintu 1 w wersji 1.37:** A7, punkt 6 (gesty).

### 2.11 (14 XII) — A11: CRUISE i E-STOP

- **A11 w toku** (kod gotowy, test na telefonie razem z A10): `driveStep` i `toggleCruise` w `src/drive/driveStep.ts` z 11 testami; `drive.tsx` woła `driveStep` co ramkę `drv`, a stan E-STOP i `as` czyta z `onTelemetry`. `CruiseButton` i `EStopButton` z propem `engaged` (podświetlenie jak w 02 i 03), `PowerGauge` z podpisem CRUISE; FWD nie świeci przy włączonym tempomacie, pedały są przygaszone przy E-STOP. Szczegóły i kryteria w opisie A11.
- **Auto-stop, zmiana:** zamiast reagować tylko na zmianę `as` z 0 na 1 (`lastAs`), aplikacja zeruje moc dodatnią i wyłącza tempomat, dopóki `as` = 1. Powód: przy trzymanym FWD moc po jednorazowym zerowaniu w następnej ramce znowu była dodatnia, więc `g` = 0 mogło nie dotrzeć do auta i blokada zostawała.
- **Ok. 1 s bez telemetrii:** moc 0 i tempomat wyłączony. Zatrzymuje to auto, gdy `drv` dochodzi, a telemetria nie wraca — failsafe w firmware wtedy nie działa.
- **E-STOP:** napis na włączonym przycisku przesuwa się o 6 pt (× skala) w prawo, bo makieta 03 ma prawy margines 10 zamiast 16 — do oceny na telefonie.
- **Kontekst v2.57:** sekcje 3, 4, 8 i 11.

### 2.10 (14 XII) — utrata łącza włącza E-STOP (protokół v1.1)

- **Protokół v1.1:** failsafe po ok. 1 s bez `drv` zamiast 300 ms; gdy ostatnia ramka `drv` miała `g` ≠ 0, failsafe włącza też E-STOP, który zostaje włączony po ponownym połączeniu (kierowca zwalnia go przytrzymaniem). Zamykanie połączenia po ok. 1 s ciszy zamiast 2 s, CONNECTION LOST po ok. 1 s, ping co ok. 0,25 s. Powód: po utracie łącza w trakcie jazdy auto nie może samo ruszyć ze starą mocą, gdy ramki `drv` znowu zaczną dochodzić, a stan E-STOP po połączeniu pochodzi z auta, nie z pamięci aplikacji.
- **W5:** warunek i krok 5 z nowym failsafe. **A12:** po co ramka z mocą 0 na koniec sesji. **A14:** CONNECTION LOST po ok. 1 s, E-STOP po połączeniu ze stanu `es`, bez wysyłania. **Tabela dla firmware** z nowymi wartościami, potwierdzenie v1.1 w „Do ustalenia” (pkt 2).
- **Symulator:** failsafe i zamykanie połączenia po 1 s, failsafe włącza E-STOP, progi sprawdzane co 10 ms; test bez aplikacji z `wscat -x`. **`src/config.ts`:** `PING_INTERVAL_MS = 250`, `TEL_LOST_MS = 1000`; testy `linkQuality` z progiem 1 s.
- **Plan Sprintu 1 w wersji 1.36:** tabela dla firmware i opisy zadań A1–A4 i A8 z nowymi wartościami.
- **Kontekst v2.56:** sekcje 3, 4, 6, 7, 8, 9 i 12.

### 2.9 (13 XII) — poprawki po przeglądzie

- **B11, poprawka:** `SegmentedSlider` w przewijanej liście. Wcześniej przewijanie zaczęte palcem na suwaku przewijało stronę, a suwak i tak zapisywał wartość spod palca. Teraz, dopóki palec nie przesunie się wyraźnie w poziomie (8 pt), gest może przejąć `ScrollView` — wtedy suwak wraca do `value` bez `onChangeEnd`. Ważne dla suwaków w B14–B16.
- **B4, poprawka:** `isNameValid` i „Profile z makiet” na `/dev` porównują nazwy po normalizacji obu stron.
- **A10, poprawka:** kreski `SignalBars` na ekranie jazdy skalują się razem z resztą ekranu (prop `scale`).
- **Plan Sprintu 1 w wersji 1.35:** A1, A7 i A8 ze `STICK_DEADZONE = 0.15` (dopełnienie 2.8), `scale` w tabeli B6.
- **Kontekst v2.55:** w sekcji 8 (B6) `scale` w opisie `SignalBars`.

### 2.8 (12 XII) — strefa martwa drążka skalowana razem z drążkiem

- **A10, poprawka:** strefa martwa drążka to ułamek promienia (`STICK_DEADZONE = 0.15` w `src/config.ts`), a nie stałe 15 pt. W A10 promień drążka zmalał ze 100 pt do 72 × skala (ok. 64 pt na iPhonie 12 Pro), więc 15 pt dawało ok. 23 % wychylenia zamiast 15 % z A7. Teraz na każdym ekranie jest 15 %, jak w A7. Test `stickToSteer` z promieniem 64. Sprostowanie do 2.6: w A10 zmieniła się geometria drążka; bez zmian zostały pętla 20 Hz i obsługa gestów.
- **B12, punkt 3:** „+ NEW PROFILE” opisane jako kafelek na końcu listy, widoczny zawsze — jak w kodzie i w odstępstwie z 2.3.
- **Kontekst v2.54:** sekcja 1 (etap: lista profili i wygląd ekranu jazdy gotowe), sekcja 8 (A10: strefa martwa skaluje się z drążkiem), sekcja 12 (strefa martwa drążka ok. 15 % promienia).

### 2.7 (12 XII) — poprawki A10

- **A10, poprawki po przeglądzie:** ping na ekranie jazdy czytany w pętli 20 Hz do stanu, a nie w renderze — React Compiler zapamiętywał wynik `getPingAvg()` z pierwszego renderu i ping się nie zmieniał; wzór kropek na pedałach w `<Defs>`.
- **Kontekst v2.53:** w sekcji 8 („Doświadczenia z konfiguracji”) uwaga o React Compilerze i funkcjach wywoływanych w renderze.

### 2.6 (12 XII) — A10 gotowe

- **A10 gotowe:** status w tabeli zadań. `src/app/drive.tsx` z elementami z `src/components/drive/` (`StatusTiles`, `PowerGauge`, `Stick`, `Pedal`, `SideButtons`) i `pingColor(bars)` w `src/connection/linkQuality.ts` z testem. Pętla 20 Hz i gesty bez zmian względem A7.
- **Odstępstwo od makiety 01:** wskaźnik POWER bez limitu mocy — bez ciemnożółtych kresek i białej wskazówki, tylko żółte do aktualnej mocy i szare.
- **Do czasu A11–A13:** CRUISE, E-STOP, HORN i LED są narysowane bez akcji (LED jako wyłączony); ☰ wraca do ekranu głównego, bo menu doda A13.
- **Kontekst v2.52:** A10 w sekcji 8, opis wskaźnika POWER w sekcji 11. **Plan Sprintu 1 w wersji 1.34:** `src/components/drive/` w strukturze projektu.

### 2.5 (12 XII) — kosz na zaznaczonej karcie profilu

- **B12, sprostowanie do 2.3:** zaznaczona karta ma ołówek i kosz, zgodnie z makietą 10A i opisem B12. Kosza nie ma tylko karta aktywnego profilu.

### 2.4 (12 XII) — nazwy profili wielkimi literami

- **B17:** nowy przypadek testowy — zamiana na wielkie litery w `normalizeName`.
- **Kontekst v2.51, plan Sprintu 1 w wersji 1.33:** `normalizeName` zamienia litery na wielkie, nazwy trafiają do bazy wielkimi literami.

### 2.3 (12 XII) — B12 gotowe

- **B12 gotowe:** status w tabeli zadań. `src/app/profiles.tsx` z listą kart `ProfileCard` (`src/components/`) i USE THIS PROFILE → `activate(id)`.
- **Odstępstwa od opisu B12, zgodnie z makietami 10 i 10A:** „+ NEW PROFILE” to kafelek na końcu listy, widoczny zawsze (także przy zaznaczeniu, gdy na dole jest USE THIS PROFILE); zaznaczona karta ma tylko ołówek, bez kosza.
- **Kontekst v2.50:** w sekcji 8 („Stan prac aplikacji — Sprint 2”) B12 jako gotowe.

### 2.2 (12 XII) — B11 gotowe

- **B11 gotowe:** status w tabeli zadań. W `src/components/` są `Toggle`, `ListRow` (z `EqualizerIcon`), `ColorPicker`, `FormDialog` (z `NameField`) i `SegmentedSlider`, wszystkie na `/dev`.
- **Kontekst v2.49:** w sekcji 8 („Stan prac aplikacji — Sprint 2”) B11 jako gotowe.

### 2.1 (11 XII) — tablica Sprintu 2, bez A9

- **A9 skreślone:** `send()` i `onTelemetry()` są już eksportowane z `connection.ts`, kontrakt pozwala B importować je wprost. B15 i B16 zależą tylko od B11. Zmienione: tabela zadań, kolejność, zasady ekranów ustawień (punkt „Łączność”), B15, B16.
- **Tablica „WebCar — Sprint 2”** na GitHub Projects, issues #63–#76 i #7 (W3) z etykietą `sprint-2`; numery w nowej kolumnie „Issue”. Tablica Sprintu 1 nie dodaje już nowych issues automatycznie (wyłączone „Auto-add to project”).
- **„Do ustalenia”:** zostało tylko pytanie o płytkę i firmware `drv`; właściciele przypisani na tablicy.
- **A10:** ping z `getPingAvg()`, `pingColor` do napisania. **B14:** przełączniki GYRO i CAMERA tylko zapisują ustawienie.

### 2.0 (6 XII) — szkic planu Sprintu 2

- **Kontekst v2.47:** sekcja 0 i README odsyłają też do planu Sprintu 2; w sekcji 8 nowa podsekcja „Stan prac aplikacji — Sprint 2”.
- Pierwsza wersja: cel, scenariusz demo, tabela zadań W3, W5, W6, A9–A14, B11–B17, kryteria „Gotowe, gdy”. Do potwierdzenia na planowaniu (sekcja „Do ustalenia”).
