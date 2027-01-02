# WebCar — aplikacja mobilna: plan Sprintu 3

Stan: 2 stycznia 2027 · wersja dokumentu 3.1 · zgodna z kontekstem v2.73 i planem Sprintu 1 w wersji 1.41

## W skrócie

Podział na moduły, zasady pracy, Definition of Done i kontrakt między A i B są takie same jak w Sprincie 1 (`context/plan_sprintu_1.md`). Do kontraktu dochodzi `src/db/sessions.ts` (A16). Ten plik opisuje tylko zadania Sprintu 3. Numeracja ciągnie się dalej: A15…, B18…, W7….

- **A — Jazda i łączność (Piotrek):** zapis i statystyki sesji, kamera (05, 05A), GYRO (04), testy automatyczne łączności.
- **B — Profile i ustawienia (Jagoda):** Telemetry (15–17), testy automatyczne bazy, dopracowanie wyglądu i zrzuty do pracy.
- **Razem (+ Wojtas i Wojtek):** zaległe testy ze Sprintów 1 i 2, testy na aucie, nagranie demo.

**Cel Sprintu 3:** aplikacja ma wszystkie ekrany i funkcje opisane w kontekście, a po sprincie zostają tylko poprawki.

**Gdy brakuje czasu,** pierwsze wypada GYRO (A20), a po nim testy automatyczne (A17, B19). Kamera, sesje i Telemetry muszą zostać, bo wymaga ich zakres pracy (sekcja 10 kontekstu).

## Sprint 3: pozostałe funkcje, testy i demo

**Demo — scenariusz do odegrania na iPhonie (punkty 1–6 z symulatorem, punkt 7 na aucie):**

1. Drive settings: STEERING MODE → GYRO, CAMERA → ON. DRIVE → układ 04 i obraz ze sztucznej kamery symulatora.
2. Przechył telefonu jak kierownicą: `s` w logu symulatora rośnie i maleje razem z przechyłem, a na wprost wynosi 0. Po otwarciu menu `s` = 0 mimo przechyłu.
3. Klawisz `c` w symulatorze → CAMERA CONNECTION LOST, a jazda działa dalej. Ponownie `c` → obraz wraca sam. CAMERA → OFF w ustawieniach → CAMERA OFF.
4. Zablokowanie telefonu przy trzymanym FWD: symulator nie włącza E-STOP-u.
5. TELEMETRY wybrane z menu w trakcie jazdy → na górze właśnie zakończona sesja: TODAY, kierowca, czas i statystyki.
6. Strzałki między sesjami, CLEAR HISTORY → okno 16 → stan 17, START DRIVING → Home.
7. Prawdziwe auto: jazda po podłodze z obrazem z kamery, tempomat zatrzymuje się przed przeszkodą.

Jeśli GYRO odpadnie, w punkcie 1 pomińcie STEERING MODE, a punkt 2 w całości.

**Zadania Sprintu 3** — szczegóły każdego zadania w kolejnych sekcjach.

| ID | Zadanie | Kto | Zależy od | Priorytet | Issue | Status |
|---|---|---|---|---|---|---|
| W6 | Demo i zaległe testy Sprintu 2 na iPhonie | A+B | — | Musi (na start) | #76 | Do zrobienia |
| W3 | Test na sprzęcie: hotspot + ESP32 + aplikacja (ze Sprintu 1) | A+B | płytka, firmware | Musi | #7 | Do zrobienia |
| W5 | Pierwsza jazda z aplikacji, koła w powietrzu (ze Sprintu 2) | A+B | W3, firmware | Musi | #75 | Do zrobienia |
| A15 | Moc 0 od razu po zablokowaniu telefonu | A | — | Musi (na start) | #111 | Do zrobienia |
| A16 | Sesje w bazie (`sessions.ts`) | A | — | Musi (na start) | #112 | Do zrobienia |
| A17 | Testy automatyczne łączności | A | — | Musi | #113 | Do zrobienia |
| A18 | Statystyki i zapis sesji jazdy | A | A16 | Musi | #114 | Do zrobienia |
| A19 | Kamera (05, 05A) | A | — | Musi | #115 | Do zrobienia |
| A20 | Tryb GYRO (04) | A | — | Może poczekać | #116 | Do zrobienia |
| B18 | Podwójne menu po szybkim ☰ | B | — | Musi (na start) | #117 | Do zrobienia |
| B19 | Testy automatyczne bazy | B | A16 (testy sesji) | Musi | #118 | Do zrobienia |
| B20 | Ekran Telemetry (15–17) | B | A16 | Musi | #119 | Do zrobienia |
| B21 | Safe area, dopracowanie, zrzuty do pracy | B | B20, A19 (zrzuty) | Musi | #120 | Do zrobienia |
| W7 | Testy na aucie | A+B | W5, reszta przy punktach w opisie | Musi | #121 | Do zrobienia |
| W8 | Koniec funkcji, demo i nagranie | A+B | zadania „Musi” | Musi | #122 | Do zrobienia |

**Tablica:** GitHub Projects „WebCar — Sprint 3”. Każde zadanie to issue z etykietą `sprint-3` i właścicielem. W3, W5 i W6 mają już issues: dochodzi im etykieta, a W6 dostaje tytuł z tabeli.

**Kolejność.** W6 na początku sprintu, zanim do `main` trafią większe zmiany w `drive.tsx` (A18–A20). Inaczej przy błędzie nie będzie wiadomo, czy jest stary, czy nowy. A: po kolei od A15 do A20. Prawie każde z tych zadań zmienia `drive.tsx`, więc nie róbcie ich równolegle na osobnych gałęziach. B: B18 → B19 → B20 → B21. W3 i W5 mają pierwszeństwo, gdy tylko będą płytka i firmware, a zaraz po nich punkty 1 i 2 z W7.

## Do ustalenia

1. **Na czym pokazujecie aplikację na obronie:** Expo Go z laptopem obok albo osobny build, który wymaga płatnego konta Apple Developer albo Maca (kontekst, sekcja 8). Jeszcze nie wiadomo. Decyzja musi zapaść przed W8, bo osobny build trzeba jeszcze przygotować i sprawdzić.

## Sprint 3 — zadania wspólne

### W3 — Test na sprzęcie: hotspot + ESP32 + aplikacja

**A + B + Wojtas albo Wojtek · gdy płytka główna i firmware mają serwer WebSocket**

Kroki i kryteria są w planie Sprintu 1 (sekcja W3).

### W5 — Pierwsza jazda z aplikacji (koła w powietrzu)

**A + B + Wojtas albo Wojtek · zależy od: W3, firmware**

Warunek dla firmware, kroki i kryteria są w planie Sprintu 2 (sekcja W5). Dochodzi jeden krok: przy trzymanym FWD zresetujcie ESP32. Po powrocie łącza koła mają stać, dopóki nie puścicie FWD i nie naciśniecie go ponownie (sekcja 12 kontekstu, pkt 11).

**Gotowe, gdy** (oprócz kryteriów z planu Sprintu 2):

- [ ] pedał trzymany przez cały restart ESP32 nie rusza kołami

### W6 — Demo i zaległe testy Sprintu 2 na iPhonie

**A + B · na początku sprintu**

Najpierw punkty 1–6 demo z planu Sprintu 2, potem lista niżej. Jeśli Expo Go nie otworzy projektu, bo przeszło na SDK 59, zacznijcie od aktualizacji (plan Sprintu 1, „Ryzyka”).

**Gotowe, gdy** (kryteria A3 i A10–A14 są przeniesione ze Sprintu 2):

- [x] zadania Sprintu 3 są na tablicy „WebCar — Sprint 3” z właścicielami
- [ ] punkty 1–6 demo Sprintu 2 odegrane, a to, co nie działa, jest spisane
- [ ] A3: klawisz `p` na dłużej niż 3 s daje w konsoli Metro co ok. 3 s `[conn] dead` i nowe połączenie, a po ponownym `p` samo wraca `online`
- [ ] A10: liczba pingu na kafelku zmienia się najwyżej raz na sekundę
- [ ] A11: REV przy jeździe do przodu hamuje do 0 i zostaje na 0, a ponowne naciśnięcie REV jedzie wstecz; to samo z FWD przy jeździe wstecz
- [ ] A11: Centrum sterowania otwarte przy włączonym CRUISE daje w logu `g=0 s=0 c=0`, a po jego zamknięciu auto dalej stoi
- [ ] A13: stan 07 zgodny z makietą; po BACK TO DRIVING moc 0 i działający drążek
- [ ] A13: przyciski menu reagują też, gdy drugi palec dalej trzyma pedał
- [ ] A13: HOME i LIGHT & SOUND wracają do pionu, a na Light & sound podświetlenie się świeci
- [ ] A14: klawisz `p` pokazuje okienko po ok. 4 s, a ponowne `p` je chowa; po `k` okienka nie ma, tylko kafelek łącza na chwilę robi się czerwony
- [ ] A14: stan 06 zgodny z makietą
- [ ] A14: dotknięcie tła potrząsa okienkiem, a dotknięcie samego okienka nie; QUIT i RETRY reagują też, gdy drugi palec trzyma pedał i się po nim przesuwa
- [ ] A14: po QUIT okienko znika, a Home jest w pionie i reaguje na dotyk
- [ ] okienka 11B i 19 dalej działają (1 I zmienił się ich wspólny komponent `Dialog`)
- [ ] jeśli iPhone ma iOS 27: ekran jazdy dalej blokuje się w poziomie

### W7 — Testy na aucie

**A + B + Wojtas albo Wojtek · zależy od: W5; czego jeszcze potrzebuje dany punkt, jest przy nim w nawiasie**

Nie czekajcie na komplet: sprawdzajcie każdy punkt, gdy tylko się da. Punkty 1 i 2 najlepiej zaraz po W5, bo mogą zmienić stałe i firmware. „Pkt” to numer z listy „Do sprawdzenia na sprzęcie” w sekcji 12 kontekstu.

1. **Tempomat z auto-stopem** (czujniki i auto-stop w firmware): przed kartonem, przy kilku mocach (pkt 2). Potem REV i ponowne FWD.
2. **Jazda po podłodze** z limitem 30 %, a jeśli jest dość miejsca, także 100 %: droga, jaką auto przejeżdża po utracie łącza (pkt 9), i moc, od której rusza do tyłu (pkt 10).
3. **HORN, radio, podświetlenie, kierunkowskazy i pikanie przy cofaniu** (te funkcje w firmware).
4. **Kamera** (A19, Xiao): zapiszcie ping i RSSI z obrazem i bez niego. Odłączcie kamerze zasilanie na ok. 10 s → CAMERA CONNECTION LOST, a po podłączeniu obraz wraca sam. Potem zresetujcie ją przyciskiem. Tak krótkiej przerwy zapytania o `/status` mogą nie zauważyć, a obraz zostanie zamrożony. Jeśli tak się stanie, aplikacja ma otwierać strumień od nowa także wtedy, gdy według `/status` nikt go nie ogląda (pole `stream`).
5. **Telemetry po jeździe** (A18, B20, czujniki): odległości, RSSI i temperatura mają sensowne wartości.
6. **GYRO** (A20, jeśli powstanie): koła nie drgają na wprost, a pełny skręt jest przy ok. 30° przechyłu.

**Gotowe, gdy:**

- [ ] wszystkie punkty są sprawdzone, a to, co nie działa, jest spisane
- [ ] auto-stop zatrzymuje auto przed przeszkodą przy progu ustawionym w aplikacji
- [ ] ok. 10 minut jazdy z obrazem w jednym pomieszczeniu bez CONNECTION LOST
- [ ] pomiary i zmienione stałe są w sekcji 12 kontekstu, a poprawki po testach scalone

### W8 — Koniec funkcji, demo i nagranie

**A + B · koniec Sprintu 3 · zależy od: wszystkie zadania „Musi”**

1. Od tej chwili do `main` trafiają tylko poprawki.
2. Odegrajcie i nagrajcie scenariusz demo: ekran telefonu i auto z boku. Nagrywanie ekranu włączcie przed wejściem na ekran jazdy, bo otwarcie Centrum sterowania zeruje moc.
3. Sprawdźcie aplikację w takiej postaci, w jakiej będzie na obronie („Do ustalenia”).

**Gotowe, gdy:**

- [ ] demo odegrane i nagrane
- [ ] aplikacja sprawdzona w takiej postaci, w jakiej będzie na obronie
- [ ] wszystkie zadania „Musi” są gotowe, a znane braki spisane

## Sprint 3 — zadania Osoby A (jazda i łączność)

### A15 — Moc 0 od razu po zablokowaniu telefonu

**A · zależy od: — · na start**

**Po co:** po zablokowaniu telefonu w trakcie jazdy połączenie może się zamknąć, zanim pętla `drv` wyśle ramkę z mocą 0. Auto jedzie wtedy jeszcze ok. 1 s, aż zatrzyma je failsafe, i ma włączony E-STOP.

1. Na końcu `releaseControls()` w `src/app/drive.tsx`: `send({ t: 'drv', g: 0, s: 0, c: 0 })`. Ramka wychodzi od razu, bez czekania na następny obieg pętli. Ta funkcja działa też przy otwarciu menu i utracie łącza, a tam dodatkowa ramka nie szkodzi.
2. Kontekst, sekcja 6: opis przejścia aplikacji w tło.

**Gotowe, gdy:**

- [ ] 5 razy z rzędu: po zablokowaniu telefonu przy trzymanym FWD symulator nie wypisuje `FAILSAFE w trakcie jazdy → E-STOP`

### A16 — Sesje w bazie

**A · zależy od: — · na start, bo czekają na to B19 i B20**

1. `src/db/sessions.ts`. Tabela `sessions` jest w bazie od Sprintu 1, więc migracji nie trzeba. To część kontraktu między A i B, plik zmienia tylko A.

   ```ts
   export type Stat = { min: number; avg: number; max: number };
   export type Session = {
     id: number;
     startedAt: string;             // ISO
     driverName: string;
     durationS: number;
     closestFrontCm: number | null; // null = nic nie zmierzono
     closestRearCm: number | null;
     power: Stat | null;            // null = brak pomiarów
     ping: Stat | null;
     jitter: Stat | null;
     rssi: Stat | null;
     temp: Stat | null;
   };
   export function saveSession(session: Omit<Session, 'id'>): Promise<void>;
   export function getSessions(): Promise<Session[]>; // od najnowszej: po started_at, nie po id
   export function clearSessions(): Promise<void>;
   ```

2. `saveSession()` zapamiętuje swój `Promise` w zmiennej modułu, a `getSessions()` najpierw na niego czeka, także gdy zapis się nie udał. Bez tego TELEMETRY wybrane z menu w trakcie jazdy może nie pokazać sesji, która właśnie się skończyła: `expo-sqlite` wykonuje zapytania równolegle, więc odczyt może wyprzedzić zapis. Testy z B19 tego nie wykryją, bo sztuczna baza działa po kolei.
3. `formatClock` z `drive.tsx` do wspólnego pliku `src/format.ts`, bo ten sam format `mm:ss` pokaże Telemetry.

**Gotowe, gdy:**

- [ ] `npm run typecheck` przechodzi, a typy i funkcje są takie jak wyżej; zapytania sprawdza B19

### A17 — Testy automatyczne łączności

**A · zależy od: —**

**Po co:** `connection.ts` i `sync.ts` nie mają żadnych testów, a A18 zmienia `connection.ts`.

1. `src/connection/connection.test.ts`: sztuczny `WebSocket` (klasa w pliku testu ze stałą `OPEN`, która zapamiętuje wysłane ramki i pozwala wywołać `onopen`, `onmessage` i `onclose`) oraz sztuczny zegar Jest (`jest.useFakeTimers()`), dzięki któremu 3 s mijają od razu.
2. Moduł trzyma stan w zmiennych (`ws`, `status`, `started`), więc każdy test wczytuje go od nowa (`jest.resetModules()`, potem `require`).
3. `AppState` w Jest to atrapa, która sama niczego nie zgłasza. Przejście w tło wywołujecie funkcją, którą przekazał jej moduł: `AppState.addEventListener.mock.calls[0][1]('background')`. `AppState` też wczytajcie po `jest.resetModules()`, bo wcześniejszy to inny obiekt.
4. Przypadki dla `connection.ts`:
   - online dopiero po pierwszej ramce `tel`, offline po 1 s ciszy;
   - zerwane połączenie: jedna nowa próba po 1 s, także gdy przyjdą i `onerror`, i `onclose`;
   - 3 s ciszy: nowe gniazdo, a spóźniona ramka i spóźnione zamknięcie starego są ignorowane;
   - `background` zamyka połączenie i wstrzymuje próby, `active` łączy od razu, `inactive` nic nie zmienia;
   - `send()` bez otwartego gniazda zwraca `false`;
   - `getPingAvg()`: średnia z 8 ostatnich pomiarów, `null` bez pomiarów i po 3 s bez `pong`.
5. `src/connection/sync.test.ts`: profil podstawcie przez `jest.mock('@/db/profiles')`, żeby test nie zależał od bazy (B19). Przypadki: po połączeniu `cfg` ze wszystkimi polami i `act led` z zapamiętanym stanem; `act radio` dopiero po ramce `tel` i tylko gdy stacja jeszcze nie gra; szybka zmiana 1 → 2 → 1 kończy się na stacji 1.

**Gotowe, gdy:**

- [ ] `npm test` przechodzi, a wszystkie przypadki z kroków 4 i 5 są pokryte
- [ ] usunięcie każdego z dwóch warunków `socket !== ws` wywala test (potem cofnięte)

### A18 — Statystyki i zapis sesji jazdy

**A · zależy od: A16**

1. `src/connection/connection.ts`: `onPing(cb)`, działa jak `onTelemetry` i podaje każdy pomiar pingu. `getPingAvg()` nie wystarczy, bo to średnia z 8 pomiarów i jittera się z niej nie policzy.
2. `src/drive/sessionStats.ts`: czyste funkcje z testami, które dokładają pomiar (min, max, suma, liczba) i na koniec zwracają wynik. Zasady:
   - moc bez znaku, co ramkę `drv`; postój i otwarte menu liczą się jako 0;
   - jitter to różnica dwóch kolejnych pingów bez znaku, więc pierwszy ping go nie daje;
   - odległości `-1` i `null` są pomijane;
   - bez połączenia nie przybywa pomiarów, także pingu (`pong` może wtedy jeszcze przychodzić), ale czas sesji biegnie dalej.
3. `drive.tsx`: pomiary zbierane w `useRef`, bez zapisu do bazy w trakcie jazdy. `saveSession()` raz, przy wyjściu z ekranu (menu albo QUIT), po ostatniej ramce `drv`.
4. Kontekst, sekcja 7: postój i otwarte menu liczą się do średniej mocy jako 0.

Sesja przepada, gdy ktoś w trakcie jazdy wyrzuci aplikację z listy otwartych, bo zapis jest dopiero na końcu. Tak zakłada kontekst.

**Gotowe, gdy:**

- [ ] testy `sessionStats`: min, średnia i max, moc ujemna, jitter (także gdy ping maleje), pominięte odległości, sesja bez pomiarów
- [ ] wyjście przez menu i przez QUIT zapisuje dokładnie jedną sesję, a otwarcie menu i utrata łącza jej nie dzielą
- [ ] (gdy jest już B20) TELEMETRY wybrane z menu w trakcie jazdy od razu pokazuje właśnie zakończoną sesję
- [ ] dalej ok. 20 ramek `drv` na sekundę

### A19 — Kamera (05, 05A)

**A · zależy od: —**

**Po co:** podgląd wideo jest wymagany zakresem pracy, a sztuczna kamera w symulatorze pozwala go zrobić bez Xiao.

1. **Symulator:** na porcie 8082 `/stream` (kilka plików JPG 640×480 wysyłanych w kółko jako MJPEG) i `/status` (JSON z polami `cam`, `stream`, `rssi`). Port 8081 zajmuje Metro. Klawisz `c`: kamera milknie bez zamykania połączeń, jak po odcięciu zasilania, a po ponownym `c` działa znowu. Zanim napiszecie resztę, otwórzcie `/stream` w Safari na iPhonie: jeśli obraz się tam nie rusza, w `WebView` też nie będzie.
2. **`src/config.ts`:** adresy `/stream` i `/status` dla symulatora i dla Xiao (dziś `CAMERA_URL` zawsze wskazuje prawdziwą kamerę). Przełącza je osobna stała `USE_MOCK_CAMERA`, a nie `USE_MOCK`. Dzięki temu Xiao sprawdzicie z symulatorem auta, zanim będzie płytka główna.
3. **`src/components/drive/CameraView.tsx`**, trzy stany:
   - kamera wyłączona w profilu → CAMERA OFF, bez strumienia i bez zapytań;
   - kamera odpowiada → `WebView` z małą stroną HTML, na której jest tylko `<img>` z adresem strumienia (`object-fit: cover`, bez przewijania i dotyku);
   - kamera nie odpowiada → CAMERA CONNECTION LOST, a `WebView` znika. To zamyka stare połączenie, bo kamera obsługuje jeden strumień naraz.
4. **Skąd wiadomo, że kamera działa:** co 3 s (`CAMERA_RETRY_MS`) zapytanie o `/status` z limitem czasu 3 s. W kontekście (sekcja 12, pkt 8) to był plan awaryjny, teraz robicie tak od razu. Telefon tylko odbiera strumień, więc gdy kamera straci zasilanie, może długo tego nie zauważyć, a obraz po prostu zamarznie. Błąd samego obrazu (`onerror` w `<img>`) też pokazuje CAMERA CONNECTION LOST, a następna udana odpowiedź `/status` otwiera strumień od nowa.
5. Do pierwszej odpowiedzi ramka jest pusta, żeby napis nie migał po każdym wejściu na ekran. W tle `drive.tsx` w ogóle nie renderuje `CameraView` (`inBackground`), więc zapytania też stają, a po powrocie wszystko zaczyna się od nowa.
6. Tło strony HTML i samego `WebView` ustawcie na kolor ekranu. Domyślnie jest białe i mignęłoby przed pierwszą klatką.
7. Kontekst: sekcje 3, 11 i 12. Klawisz `c` w `tools/mock-car/README.md`.

**Gotowe, gdy:**

- [ ] `/stream` symulatora pokazuje ruchomy obraz w przeglądarce na komputerze i w Safari na iPhonie
- [ ] obraz jest w ramce na ekranie jazdy, a stany 05 i 05A są zgodne z makietami
- [ ] `c` w symulatorze: po najwyżej ok. 6 s CAMERA CONNECTION LOST, a jazda działa dalej; ponowne `c`: obraz wraca sam
- [ ] obraz wraca po zablokowaniu i odblokowaniu telefonu, a CAMERA CONNECTION LOST przy tym nie miga
- [ ] przy włączonym obrazie dalej ok. 20 ramek `drv` na sekundę, a brak kamery nigdy nie pokazuje CONNECTION LOST

### A20 — Tryb GYRO (04)

**A · zależy od: — · pierwsze do odłożenia**

1. **Kąt:** `Accelerometer` z `expo-sensors`, odczyt co 50 ms, tylko na ekranie jazdy i tylko w trybie GYRO. Przechył to `atan2(-y, -x)` zamienione na stopnie. Liczą się obie osie w płaszczyźnie ekranu, więc odchylenie ekranu w stronę kierowcy nic nie zmienia.
2. **`tiltToSteer(deg)` w `src/drive/steering.ts`** z testami: do 3° `s` = 0, dalej liniowo do ±100 przy 30°, powyżej dalej ±100. Stałe są już w `config.ts`. Przy przechyle w lewo zaokrąglenie może dać `-0`, a `toBe(0)` go nie przepuści (plan Sprintu 1, A8, krok 4). Wystarczy dodać `+ 0`.
3. **Wygładzanie** co ramkę `drv`: `s = s_poprz + 0,3 × (s_cel − s_poprz)`. W `steerRef` trzymajcie wartość ułamkową, a zaokrąglajcie dopiero przy wysyłaniu. Przy zaokrąglaniu w każdej ramce skręt staje na 99 zamiast na 100, a po wyprostowaniu telefonu na 1 zamiast na 0.
4. **Kiedy `s` = 0 mimo przechyłu:** przy otwartym menu, bez łącza i gdy aplikacja nie jest na pierwszym planie. `releaseControls()` zeruje wtedy `steerRef`, więc koła prostują się od razu. Dopóki `controlsLocked()` zwraca `true`, pętla `drv` tej wartości nie zmienia, a potem skręt rusza od 0.
5. **Zmiany w `controlsLocked()`:** dopiszcie pierwszy plan (`AppState.currentState`). Przy drążku wystarczyło puścić gałkę, ale z GYRO przy otwartym Centrum sterowania koła skręcałyby za telefonem. Funkcję przenieście nad pętlę `drv`, która będzie jej używać. Inaczej React Compiler bez komunikatu pominie cały ekran (kontekst, sekcja 8, „Kolejność funkcji a React Compiler”).
6. **Telefon leży płasko** (obie osie razem poniżej ok. 0,2 g): kąta nie da się policzyć, więc celem jest 0, a koła wracają na wprost płynnie.
7. **Układ 04:** bez drążka, REV w lewym dolnym rogu, FWD w prawym, oba 140×164 (nowy rozmiar w `Pedal`), a obok REV kolumna: HORN nad LED. Reszta ekranu bez zmian. Przy E-STOP przygaszajcie same pedały: dziś przygasa cały rząd, a w 04 obok REV stoją HORN i LED, które wtedy działają.
8. Kontekst: sekcje 4 i 12 (telefon leżący płasko).

**Gotowe, gdy:**

- [ ] testy `tiltToSteer` (0° i 3° → 0, 16,5° → 50, 30° i 45° → 100, to samo w lewo) i wygładzania (dochodzi do 100 i wraca dokładnie do 0)
- [ ] stan 04 zgodny z makietą
- [ ] przechył w prawo daje `s` > 0, w lewo `s` < 0, a na wprost log symulatora przez 10 s pokazuje `s=0`, także przy ekranie odchylonym do tyłu
- [ ] `s` = 0 przy otwartym menu, po `p` w symulatorze i przy otwartym Centrum sterowania; po powrocie przechył znowu działa
- [ ] STICK działa jak wcześniej, a w obu trybach jest ok. 20 ramek `drv` na sekundę

## Sprint 3 — zadania Osoby B (profile i ustawienia)

### B18 — Podwójne menu po szybkim ☰

**B · zależy od: — · na start**

`openMenu()` w `src/navigation.ts`:

1. `router.navigate` zamiast `router.push`. `push` wywołany dwa razy otwiera dwa menu, a `navigate` na otwarty już ekran niczego nie dokłada. Tak samo działa DRIVE.
2. Gdy `from` to `/menu`, funkcja nic nie robi. Po pierwszym dotknięciu `usePathname()` zwraca już `/menu`, więc drugie dotknięcie podmieniłoby `from` i menu przestałoby podświetlać bieżący ekran.
3. Kontekst, sekcja 8: „Podwójne dotknięcie przycisku nawigacji” i opis B7.

**Gotowe, gdy:**

- [ ] po kilku szybkich dotknięciach ☰ na Home i na Radio jedno ✕ zamyka menu, a bieżący ekran jest w nim podświetlony

### B19 — Testy automatyczne bazy

**B · zależy od: A16 (tylko testy sesji)**

**Po co:** dziś testy sprawdzają tylko reguły nazw (B17), więc literówka w zapytaniu SQL wyjdzie dopiero na telefonie.

1. `__mocks__/expo-sqlite.js` w katalogu głównym repo. Jest sam podstawi ten plik za `expo-sqlite`. W środku jest `openDatabaseAsync()`, które daje bazę w pamięci na SQLite wbudowanym w Node (`node:sqlite`, bez nowych paczek) z pięcioma funkcjami, których używa kod: `execAsync`, `runAsync`, `getFirstAsync`, `getAllAsync`, `withTransactionAsync`.
2. Ten plik musi wyrównać trzy różnice: `node:sqlite` zwraca `lastInsertRowid`, a kod czyta `lastInsertRowId`; przy braku wiersza daje `undefined` zamiast `null`; parametry podane jako tablica trzeba mu rozłożyć (`...params`).
3. Bazę otwierajcie z `enableForeignKeyConstraints: false`. Node domyślnie pilnuje kluczy obcych, a SQLite w telefonie nie, więc bez tego test nie zauważy braku `PRAGMA foreign_keys = ON`.
4. Przed każdym testem `resetDb()`.
5. Przypadki:
   - `db.ts`: pusta baza ma jeden aktywny profil DRIVER, a `resetDb()` przywraca ten stan i czyści sesje; `DELETE` aktywnego profilu wysłany wprost przez `getDb()` odrzuca sama baza (tylko ten przypadek sprawdza klucze obce, bo `deleteProfile()` rzuca błąd wcześniej);
   - `profiles.ts`: tworzenie i zmiana nazwy, odrzucony duplikat (`maja` przy istniejącym `MAJA`), `updateProfile` zmienia tylko podane pola, aktywnego profilu nie da się usunąć, a na liście jest pierwszy;
   - `sessions.ts`: zapis i odczyt, najnowsza sesja pierwsza (także gdy starsza została zapisana później), brak pomiarów jako `null`, `clearSessions()`.

Zapytania z `db.ts` i `profiles.ts` działają na `node:sqlite` (sprawdzone 1 I w Node 26, jeszcze bez Jest).

**Gotowe, gdy:**

- [ ] `npm test` przechodzi na obu komputerach, a wszystkie przypadki z kroku 5 są pokryte
- [ ] celowa literówka w nazwie kolumny wywala test, a usunięcie `PRAGMA foreign_keys = ON` też (potem cofnięte)

### B20 — Ekran Telemetry (15–17)

**B · zależy od: A16**

1. `/dev`: przycisk „Sesje z makiety”, który przez `saveSession()` dodaje sesję z makiety 15 (KAROL, 04:12), jedną z wczoraj i jedną bez pomiarów. Dzięki temu ekran nie czeka na A18.
2. `src/app/telemetry.tsx`: `getSessions()` po wejściu na ekran, najpierw widać najnowszą sesję.
3. Wiersz sesji: ‹ to starsza, › nowsza, a na końcach listy strzałka jest przygaszona. W środku data (TODAY albo np. `31 DEC`), kierowca i czas trwania: `formatClock(durationS * 1000)`, bo ta funkcja przyjmuje milisekundy. Dzień liczcie z daty lokalnej: `startedAt` jest w UTC, więc jazda tuż po północy miałaby wczorajszą datę.
4. CLOSEST FRONT i CLOSEST REAR: `InfoTile` bez lewej kreski, jak w makiecie.
5. Pięć wierszy statystyk: średnia z jednostką, min, max i pasek ze znacznikiem w miejscu średniej, `(avg − min) / (max − min)`. Liczby zaokrąglajcie do całkowitych dopiero przy wyświetlaniu. Gdy min = max, znacznik stoi na środku, bo dzielenie przez 0 daje `NaN`. Z symulatorem tak jest zawsze dla temperatury (stałe 47).
6. Brak pomiaru → „—” i bez znacznika.
7. CLEAR HISTORY → `Dialog` (16) → `clearSessions()` → stan 17. START DRIVING → `navigateFromMenu('/')`.

**Gotowe, gdy:**

- [ ] stany 15, 16 i 17 zgodne z makietami
- [ ] strzałki przechodzą przez wszystkie sesje i zatrzymują się na końcach
- [ ] sesja bez pomiarów pokazuje „—”, nigdzie nie ma `NaN`
- [ ] po CLEAR jest stan 17, a START DRIVING prowadzi na Home
- [ ] historia działa bez połączenia z autem

### B21 — Safe area, dopracowanie, zrzuty do pracy

**B · zależy od: B20, a do zrzutów ekranu jazdy także A19 i A20 (jeśli powstanie)**

1. Wszystkie ekrany pionowe na iPhonie obok makiet: nic nie wchodzi pod pasek stanu ani pod pasek Home, a długie listy się przewijają.
2. Różnice od makiet poprawcie albo dopiszcie do odstępstw w sekcji 11 kontekstu.
3. Zrzuty ekranów do pracy: każdy stan z listy w sekcji 11 kontekstu. Trafiają do `docs/zrzuty/`, a nazwa pliku to numer makiety, np. `05A.png`.

**Gotowe, gdy:**

- [ ] każdy ekran pionowy porównany z makietą na iPhonie
- [ ] w `docs/zrzuty/` jest zrzut każdego stanu z sekcji 11 (04 tylko, jeśli powstanie GYRO)

## Czego potrzebujecie od Wojtasa i Wojtka w Sprincie 3

| Co firmware ma umieć | Do czego w aplikacji |
|---|---|
| wszystko z tabeli w planie Sprintu 2; wartość `HARD_CAP_PCT` (sekcja 12 kontekstu) | W3, W5 |
| kamera Xiao w hotspocie, stały IP `172.20.10.14`: `/stream` na porcie 81 i `/status` na porcie 80, który odpowiada także w trakcie strumienia; pole `stream` mówi, czy ktoś go teraz ogląda | A19, W7 |
| czujniki ToF: `d1` i `d2` (`-1` = nic w zasięgu, `null` = błąd) | A18, W7 |
| auto-stop przy `c` = 1 i flaga `as`; pikanie przy cofaniu | W7 |

Kamera nie zależy od płytki głównej, więc można ją uruchomić jako pierwszą i sprawdzić w aplikacji z symulatorem auta (`USE_MOCK_CAMERA`, A19).

## Zmiany w tej wersji

### 3.1 (2 I) — tablica Sprintu 3

- **Tablica „WebCar — Sprint 3”** na GitHub Projects, nowe issues #111–#122 oraz przeniesione #7 (W3), #75 (W5) i #76 (W6); numery w kolumnie „Issue”. Tablice Sprintów 1 i 2 są zamknięte.

### 3.0 (2 I) — plan Sprintu 3

- Pierwsza wersja: cel, scenariusz demo, tabela zadań, kryteria „Gotowe, gdy”.
- **Ze Sprintu 2:** W3, W5, W6, 11 kryteriów A10–A14 i test ponownego łączenia z A3 (lista w W6).
- **Spoza harmonogramu:** A15, A17, B18 i B19, czyli problemy z przeglądu kodu 1 I.
