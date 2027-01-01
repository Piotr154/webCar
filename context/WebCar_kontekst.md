# WebCar — kontekst projektu

Stan: 2 stycznia 2027 · wersja dokumentu 2.73

## 0. Jak korzystać z tego dokumentu

To jest **jedyny plik z kontekstem projektu** (podział pracy i zadania są osobno: `context/plan_sprintu_1.md` — podział pracy, zasady i Sprint 1; `context/plan_sprintu_2.md` — Sprint 2; `context/plan_sprintu_3.md` — Sprint 3). Opisuje sprzęt, połączenia, firmware, protokół i aplikację mobilną (tylko iOS, iPhone).

Oznaczenia w tekście:

- **[SZACUNEK]** — wartość niezmierzona na naszym sprzęcie, do weryfikacji w testach. Stałe do dobrania są zebrane w sekcji 12.
- **[PROPOZYCJA]** — rozwiązanie zaproponowane, jeszcze niepotwierdzone przez zespół.

Zasady: zespół jest na poziomie początkującym w programowaniu — rozwiązania mają być możliwie proste, bez nadmiarowych warstw abstrakcji. Nie projektujemy funkcji opartych na danych, których pojazd nie mierzy (sekcja 5).

**Zakres uwag.** Przy przeglądzie skupiamy się na aplikacji, protokole i logice firmware. Nie zgłaszaj uwag do sprzętu (schemat, dobór elementów, zasilanie, okablowanie), kosztorysu (sekcja 13) ani formalnej zgodności z zakresem pracy zgłoszonym na uczelni (sekcja 1), chyba że użytkownik wprost o to poprosi. Te obszary zespół prowadzi poza tym dokumentem, a sekcje 2, 13 i 14 są tu tylko informacyjnie. Znane problemy sprzętowe (np. VIN czujników ToF = 5 V) są opisane w sekcji 2 i zespół o nich wie.

## 1. Kontekst

**Temat pracy (zgłoszony na uczelni):** WebCar – internetowy system sterowania i monitorowania wielofunkcyjnego pojazdu mobilnego IoT

**Zakres pracy (zgłoszony na uczelni):**

1. Przegląd rozwiązań technologicznych związanych ze zdalnym sterowaniem pojazdami, systemami IoT oraz komunikacją bezprzewodową.
2. Zaprojektowanie i realizacja platformy sprzętowej pojazdu obejmującej napęd, zasilanie, jednostkę sterującą oraz elementy pomiarowe i wykonawcze.
3. Opracowanie konstrukcji mechanicznej oraz karoserii z wykorzystaniem modelowania CAD oraz technologii druku 3D.
4. Implementacja oprogramowania wbudowanego do sterowania pojazdem, obsługi urządzeń peryferyjnych oraz akwizycji danych pomiarowych.
5. Zaprojektowanie i realizacja serwera oraz bazy danych do komunikacji, monitorowania i zarządzania systemem.
6. Opracowanie aplikacji webowej umożliwiającej zdalne sterowanie pojazdem, podgląd wideo oraz wizualizację danych telemetrycznych.
7. Integracja, testy oraz weryfikacja i walidacja poprawności działania systemu.

**Założenie zespołu:** zgłoszony zakres nie musi być spełniony dosłownie. Część punktów realizujemy inaczej, niż sugeruje ich brzmienie: punkt 5 (serwer i baza danych) to serwer WebSocket na głównym ESP32 oraz lokalna baza SQLite w aplikacji (sekcja 7), a punkt 6 (aplikacja webowa) to aplikacja mobilna na iPhone'a (sekcja 8).

Praca inżynierska na studiach informatycznych, zespół czteroosobowy (Piotrek, Wojtas, Jagoda, Wojtek). Role: aplikacja mobilna; systemy IoT i backend; dobór komponentów i platforma sprzętowa; karoseria CAD/druk 3D.

Cel: zdalnie sterowany model samochodu z rozbudowaną elektroniką, sterowany z aplikacji na iPhonie przez WiFi, z podglądem wideo i telemetrią.

Etap: sprzęt w trakcie montażu i testów podzespołów; schemat płytki głównej gotowy; działa osobny program testowy (strona WWW w sieci tworzonej przez ESP32, 35 testów z jednej listy, podrozdział 8.2.1 pracy), a docelowy firmware jest do zrobienia (sekcja 6). Projekt aplikacji założony (Expo SDK 58): gotowe są ekrany Home, Menu, Driver profiles (z oknami nowego profilu, edycji i usuwania), Drive settings, Light & sound i Radio oraz ekran jazdy STICK (CRUISE, E-STOP, HORN i LED); menu w trakcie jazdy i okienko CONNECTION LOST są w kodzie i czekają na test na iPhonie (Sprint 3, W6); do zrobienia w Sprincie 3 są tryb GYRO, obraz z kamery oraz sesje jazdy z ekranem Telemetry (teraz zaślepka); gotowe są też typy protokołu, symulator auta, łączność (ping, wskaźnik jakości łącza, synchronizacja po połączeniu), baza SQLite z profilami (z `useProfiles()` dla ekranów), komponenty interfejsu (bazowe i do ekranów ustawień) i testy jednostkowe — stan prac w sekcji 8. Istnieją makiety ekranów (sekcja 11).

## 2. Platforma sprzętowa

### Podwozie i napęd

| Element | Model | Uwagi |
|---|---|---|
| Podwozie | Tamiya TT-02D Drift | 1:10, gotowe RC, 4WD, napęd wałem, amortyzatory olejowe; drukowane w 3D są karoseria i płyta montażowa pod elektronikę (rozdział 4 pracy) |
| Silnik | RS-540 szczotkowy (Sport Tuned) | 3× kondensator 0,1 µF odkłócający |
| Regulator (ESC) | Hobbywing QuicRun WP-1060, 60 A | BEC 6 V / 3 A, sygnał PWM 50 Hz; tryb **Fwd/Rev** (zworka — sekcja 4); zabezpieczenia: odcięcie przy niskim napięciu (LVC), przegrzanie, zanik sygnału |
| Serwo skrętu | TowerPro SG5010 | zasilane z BEC regulatora (szyna +6V_BEC), nie z szyny 5 V |

Regulator przyjmuje wyłącznie zasilanie i sygnał PWM. Nie ma telemetrii — mikrokontroler nie zna prądu, obrotów ani temperatury silnika.

### Jednostka sterująca

Waveshare ESP32-S3-WROOM-1-N8R8 — jedyny „mózg" pojazdu. Zasilany z szyny 5 V przez pin 5V. Ma wbudowany czujnik temperatury chipu oraz NVS — trwałą pamięć na ustawienia. Na pojeździe nie ma komputera pokładowego ani serwera.

Na N8R8 zajęte/zarezerwowane są: GPIO26–37 (Flash/PSRAM oktalny), GPIO0/3/45/46 (strapping), GPIO19/20 (USB). Wbudowana dioda RGB to **GPIO38** (podobne płytki miewają ją na GPIO48 — sprawdzić oznaczenie na naszej). Schemat nie używa żadnego z tych pinów.

### Zasilanie

LiPo 2S 7,4 V 6000 mAh (XT90/T-Plug) → bezpiecznik inline 15 A → wyłącznik główny → rozgałęzienie:

- **gałąź mocy:** regulator ESC → silnik; BEC regulatora (+6 V) → przez złącze J_ESC na płytkę → serwo (J_SERWO)
- **gałąź logiki:** bezpiecznik 3 A → przetwornica LM2596 (7,4 V → 5,0 V, ustawić miernikiem przed podłączeniem) → złącze J_5V → szyna +5V płytki

Wyjść BEC (6 V) i LM2596 (5 V) nigdy nie łączymy — wspólna jest tylko masa. Wszystkie masy zebrane w jeden punkt gwiazdy. Przetwornica, akumulator, bezpieczniki, wyłącznik i regulator są poza płytką główną.

### Przypisanie pinów (zgodne ze schematem)

| GPIO | Sieć na schemacie | Element | Funkcja |
|---|---|---|---|
| 4 | ESC_SIG | ESC | PWM 1000 / 1500 / 2000 µs |
| 5 | SERVO_SIG | serwo SG5010 | PWM: 1250 µs = pełny skręt w lewo, 1500 µs = prosto, 1750 µs = pełny w prawo; wartości pośrednie proporcjonalnie do `s` z ramki `drv` (sekcja 9) |
| 6 | LED → R2 330 Ω → LED_DIN | taśma WS2813 | dane, bez konwertera poziomów (sekcja 12) |
| 7 | BUZZ | moduł buzzera aktywnego Iduino ST1143 | wł./wył., bezpośrednio z pinu (moduł ma własny tranzystor); jeden ton; pikanie przy cofaniu |
| 8 / 9 | SDA / SCL | 2× VL53L0X | I²C wspólne |
| 10 | XSHUT1 | VL53L0X #1 — **przedni**, adres 0x30 | reset/adresacja |
| 11 | XSHUT2 | VL53L0X #2 — **tylny**, adres 0x31 | reset/adresacja |
| 12 | DF_RX | DFPlayer Mini RX | UART TX ESP32 → RX DFPlayera przez R1 1 kΩ, 9600 bps |
| 14 | DF_TX | DFPlayer Mini TX | UART RX ESP32 ← TX DFPlayera |
| 15 | L_LEWY | LED | kierunkowskaz lewy |
| 16 | L_PRAWY | LED | kierunkowskaz prawy |
| 17 | L_PRZOD | LED (niebieskie) | reflektory — świecą stale, gdy pojazd jest włączony; sterowane wprost z pinu (obwód sprawdzony w testach, tabela 8.2 pracy) |
| 18 | L_TYL | LED | światła tylne — świecą tylko podczas jazdy wstecz |
| 38 | — (na płytce DevKit) | dioda RGB wbudowana | sygnalizacja stanu |
| 0 | — (na płytce DevKit) | przycisk BOOT | wgrywanie programu (testy uruchamia się ze strony WWW, sekcja 1) |

Nieużywane piny modułu (pozostawione niepodłączone): 3V3, RST, GPIO1, 2, 3, 13, 21, 39–42, 45–48, TX/RX (43/44).

### Płytka główna — złącza (ze schematu)

| Złącze | Typ | Pin 1 | Pin 2 | Pin 3 | Pin 4 | Pin 5 | Pin 6 | Pin 7 | Pin 8 |
|---|---|---|---|---|---|---|---|---|---|
| J_5V | KF301-5.0-2P | +5V (wejście z LM2596) | GND | | | | | | |
| J_ESC | PZ2.54 1×3 | ESC_SIG | +6V_BEC (z ESC) | GND | | | | | |
| J_SERWO | PZ2.54 1×3 | SERVO_SIG | +6V_BEC | GND | | | | | |
| J_KAMERA | PZ2.54 1×2 | +5V | GND | | | | | | |
| J_TOF1 | PZ2.54 1×7 (Pololu 2490) | VDD — n.c. | VIN +5V | GND | SDA | SCL | XSHUT1 | GPIO1 — n.c. | |
| J_TOF2 | PZ2.54 1×7 (Pololu 2490) | VDD — n.c. | VIN +5V | GND | SDA | SCL | XSHUT2 | GPIO1 — n.c. | |
| J_DF_L | PM2.54 1×8 (lewa strona DFPlayera) | VCC +5V | RX (przez R1 1 kΩ) | TX | DAC_R — n.c. | DAC_L — n.c. | SPK1 | GND | SPK2 |
| J_DF_R | PM2.54 1×8 (prawa strona DFPlayera) | BUSY — n.c. | n.c. | n.c. | n.c. | n.c. | n.c. | GND | n.c. |
| J_GLOSNIK | PZ2.54 1×2 | SPK1 | SPK2 | | | | | | |
| J_LED | PZ2.54 1×4 (taśma WS2813, Grove) | GND | +5V | n.c. | LED_DIN | | | | |
| J_SWIATLA | PZ2.54 1×5 | L_LEWY | L_PRAWY | L_PRZOD | L_TYL | GND | | | |
| J_BUZZER | PZ2.54 1×3 | BUZZ | +5V | GND | | | | | |

Elementy na płytce:

| Oznaczenie | Wartość | Gdzie |
|---|---|---|
| C1 | 470 µF / 25 V | +6V_BEC – GND (szpilki prądu serwa) |
| C2 | 220 µF / 10 V | +5V – GND (m.in. DFPlayer) |
| C3 | 1000 µF / 10 V | +5V – GND (taśma WS2813) |
| R1 | 1 kΩ | GPIO12 → RX DFPlayera |
| R2 | 330 Ω | GPIO6 → dane WS2813 |

Na płytce **nie ma**: konwertera poziomów dla WS2813, tranzystorów dla diod LED ani buzzera, rezystorów diod LED (montowane przy diodach, poza płytką).

**Uwaga — VIN czujników ToF = +5V.** Na płytkach Pololu 2490 linie SDA i SCL są podciągane do napięcia VIN, więc przy VIN = 5 V na GPIO8/9 ESP32 trafia 5 V, a piny ESP32-S3 nie tolerują 5 V.

### DFPlayer Mini i karta microSD

DFPlayer z wbudowanym wzmacniaczem 3 W, głośnik Adafruit 4227 (1 W / 8 Ω) na wyjściach SPK1/SPK2. Odtwarza jeden plik naraz i ma jedną głośność w skali 0–30. Wyjście BUSY nie jest podłączone — firmware sprawdza stan odtwarzania przez UART.

Układ karty (FAT32):

| Folder | Zawartość | Wywołanie |
|---|---|---|
| `/01/` | klaksony `001.mp3` … `006.mp3` | `playFolder(1, n)` |
| `/02/` | radio `001.mp3` … `005.mp3` | `playFolder(2, n)` |
| `/ADVERT/` | kopie klaksonów `0001.mp3` … `0006.mp3` | `advertise(n)` — klakson w trakcie grającego radia |

Numery w protokole (`horn`, `radio`) są liczone osobno dla każdej listy, od 1. Zawartość karty jest odczytywana przy starcie modułu — aplikacja nie wgrywa plików i nie odczytuje ich nazw. Nazwy dźwięków i utworów są wpisane na stałe w aplikacji, zgodnie z numeracją na karcie.

Klakson podczas radia: tryb „advert" (wstawka z folderu `ADVERT`, po której muzyka wraca) działa tylko wtedy, gdy coś aktualnie gra; wywołany w złym momencie może zatrzymać odtwarzanie. Firmware: gdy radio gra → `advertise(n)`, gdy nie gra → `playFolder(1, n)`.

### Oświetlenie

**Taśma WS2813** (podświetlenie podwozia, „underglow"), 30 diod, do ~1,8 A przy pełnej bieli [SZACUNEK]. Firmware ogranicza maksymalną jasność ze względu na wydajność przetwornicy — 100 % w aplikacji oznacza maksimum dopuszczone przez firmware, nie pełną moc taśmy.

**Pojedyncze diody LED** (złącze J_SWIATLA) sterowane bezpośrednio z GPIO 3,3 V, każda przez własny rezystor szeregowy przy diodzie; prąd na pin ok. 8–10 mA. Diody czerwone/żółte (Vf ~2 V): ok. 150–220 Ω. **Reflektory (L_PRZOD) są niebieskie** — niebieska dioda ma Vf ok. 3,0–3,3 V, więc przy 3,3 V z pinu zapas napięcia jest mały. W testach podzespołów obwód reflektorów działał (tabela 8.2 pracy, po poprawieniu zamienionych przewodów).

### Kamera

Seeed Xiao ESP32-S3 Sense z modułem kamery OV3660. Układ całkowicie niezależny od głównego ESP32 — dzieli z nim wyłącznie zasilanie 5 V i masę (złącze J_KAMERA). Komunikacja z aplikacją tylko przez WiFi. Jedna kamera, skierowana do przodu; nie ma kamery tylnej.

## 3. Komunikacja — hotspot iPhone'a

Obie płytki (główny ESP32 i Xiao) łączą się jako klienci z hotspotem iPhone'a, na którym działa aplikacja. Sterowanie i telemetria idą przez WebSocket do głównego ESP32, wideo (MJPEG) z Xiao bezpośrednio do telefonu. Adresy IP są stałe: ustawione w firmware płytek i wpisane w kod aplikacji — aplikacja nie ma ekranu do wpisywania adresów.

### Konfiguracja

| Gdzie | Ustawienie |
|---|---|
| iPhone | nazwa sieci `Jagoda` — hotspot nadaje pod nazwą urządzenia (Ustawienia → Ogólne → To urządzenie → Nazwa); Ustawienia → Hotspot osobisty: hasło takie jak w firmware, włączone „Pozwalaj innym na łączenie" i „Maksymalizuj zgodność" |
| firmware głównego ESP32 | nazwa sieci `Jagoda`, hasło, stały adres `172.20.10.13`, brama `172.20.10.1`, maska `255.255.255.240` |
| firmware Xiao | nazwa sieci `Jagoda`, hasło, stały adres `172.20.10.14`, brama `172.20.10.1`, maska `255.255.255.240` |
| aplikacja (stałe w kodzie) | sterowanie: `ws://172.20.10.13/ws` (port 80, ścieżka `/ws`), wideo: `http://172.20.10.14:81/stream` |

Wyjaśnienia:

- **Dlaczego stałe adresy działają:** hotspot iPhone'a używa zakresu `172.20.10.0/28` — telefon ma `.1`, urządzenia dostają adresy z zakresu `.2–.14`. (Według zgodnych doniesień użytkowników — potwierdzić na naszym iPhonie.)
- **Pasmo 2,4 GHz.** iPhone 12 i nowsze domyślnie nadają hotspot w 5 GHz, a ESP32 obsługuje tylko 2,4 GHz — dlatego „Maksymalizuj zgodność" musi być włączone.
- **Hotspot w planie operatora.** Karta SIM w tym iPhonie musi mieć dostępną funkcję hotspotu.
- **Widoczność sieci.** Urządzenia spoza Apple czasem widzą hotspot tylko wtedy, gdy na telefonie jest otwarty ekran ustawień hotspotu — przy pierwszym łączeniu warto go mieć otwartego.
- **Inne urządzenia w hotspocie.** Gdyby inne urządzenie (np. laptop programisty) dostało `.13` albo `.14`, powstałby konflikt z autem. Adresy auta są na końcu zakresu, bo telefon przydziela zwykle niskie numery; w razie problemów odłączyć i ponownie podłączyć to drugie urządzenie.
- **Pierwszy test:** ESP32 ze stałym adresem i prostą stroną WWW, otwartą w Safari na tym samym iPhonie.

### Konsekwencje dla aplikacji

- Obsługa łącza w jednym module (`send(command)`, `onTelemetry(callback)`, `onStatusChange(callback)`), żeby reszta aplikacji nie musiała znać szczegółów WebSocketa.
- Kanał wideo i kanał sterowania są niezależne. **CONNECTION LOST zależy wyłącznie od łącza sterowania** (telemetrii z głównego ESP32) — problem z kamerą nigdy go nie wywołuje.
- Automatyczne wznawianie połączenia, bez udziału kierowcy — pojazd może się zrestartować albo zgubić łącze w trakcie jazdy. Gdy auto odmówi połączenia albo je zamknie, następna próba rusza po ok. 1 s. Gdy auto nagle straci zasilanie, telefon może jeszcze długo uważać połączenie za otwarte, dlatego aplikacja nie czeka na informację o zamknięciu: po ok. 3 s bez telemetrii sama porzuca połączenie i łączy się od nowa. Tak samo po ok. 3 s przerywa próbę połączenia, na którą auto nie odpowiada, i zaczyna następną. Próby trwają na każdym ekranie, także gdy widać okienko CONNECTION LOST. W tle (aplikacja zminimalizowana, ekran zablokowany) prób nie ma, a po powrocie aplikacja łączy się od razu.
- **Utrata łącza i CONNECTION LOST** — na ekranie jazdy, w dwóch krokach:
  - **Od razu po utracie łącza** (ok. 1 s bez żadnej ramki telemetrii albo zamknięte połączenie) aplikacja wysyła w ramkach `drv` moc 0 i skręt 0, wyłącza tempomat i puszcza pedał, a kafelek łącza robi się czerwony. Pedał trzymany przez całą przerwę nie rusza więc autem po odzyskaniu łącza. Zatrzymuje to auto także wtedy, gdy łącze działa tylko w jedną stronę: ramki `drv` dochodzą do pojazdu, a telemetria nie wraca — wtedy failsafe w firmware nie zadziała, bo `drv` przychodzi (sekcja 6). Do powrotu łącza drążek, pedały i CRUISE nic nie robią; menu działa.
  - **Po kolejnych 3 s bez łącza** pojawia się okienko CONNECTION LOST z przyciskami RETRY i QUIT (makieta 06), a ekran jazdy pod nim zastyga (przyciemniony). Gdy auto nagle zamilknie, mijają razem ok. 4 s, a gdy połączenie zostanie zamknięte — ok. 3 s. Czas w tle się nie liczy: po powrocie aplikacji 3 s biegną od nowa. Opóźnienie jest po to, żeby okienko nie migało przy krótkich przerwach, które aplikacja naprawia sama (martwe połączenie porzuca po 3 s).
  - **RETRY** wymusza próbę połączenia od razu, a automatyczne próby trwają dalej. Okienko znika samo, gdy łącze wróci. Dotknięcie przyciemnionego tła go nie zamyka, tylko lekko nim potrząsa. Okienko pojawia się także przy otwartym menu (makieta 07) i przykrywa je; gdy łącze wróci, okienko znika, a menu zostaje otwarte.
  - **Odrzucone (1 I 2027):** jedna próba automatyczna, a potem tylko RETRY, oraz rzadsze próby. Na ekranie głównym nie ma RETRY, a kierowca nie wie, kiedy auto znowu działa, więc aplikacja zostawałaby na OFFLINE dłużej, niż musi.
- **Po odzyskaniu połączenia stan ekranu jazdy wraca do domyślnego** (niżej), w tym moc 0 — poza podświetleniem, które wraca do stanu sprzed utraty łącza, i E-STOP-em, którego stan pochodzi z telemetrii (`es`, niżej). **Sesja trwa dalej** — czas na ekranie liczy się dalej, a statystyki się nie zerują (sekcja 7). Aplikacja nigdy nie wysyła po ponownym połączeniu mocy sprzed utraty łącza — kierowca musi ponownie nacisnąć pedał.
- **Poza ekranem jazdy** brak połączenia nie blokuje aplikacji: profile (tworzenie, zmiana nazwy, usuwanie, wybór aktywnego), zmiana ustawień na ekranach Drive settings, Light & sound i Radio (zapisywana od razu w profilu, sekcja 7) i historia jazd działają bez auta. Ustawienia zmienione bez połączenia trafiają do pojazdu przy najbliższym połączeniu (synchronizacja, sekcja 7). Gdy użytkownik wykona akcję, która musi od razu zadziałać na aucie, a połączenia nie ma, aplikacja pokazuje okienko **NO CONNECTION** z przyciskiem CLOSE (makieta 19). Dotyczy to tylko TEST HORN. „Nie ma połączenia” znaczy tu to samo co OFFLINE na ekranie głównym, więc okienko pojawia się też wtedy, gdy auto zamilkło, a połączenie nie zostało jeszcze zamknięte. Zmiana suwaków i kolorów oraz wybór stacji radia bez połączenia nie pokazują błędu — wartość zapisuje się w profilu, a do pojazdu trafi przy synchronizacji.
- **Stan połączenia na ekranie głównym** — kafelek CONNECTION: ONLINE ze wskaźnikiem jakości łącza (niżej) / OFFLINE (makiety 08 i 08A). Bez połączenia przycisk DRIVE jest nieaktywny — na ekran jazdy można wejść tylko przy działającym połączeniu.
- **Wskaźnik jakości łącza** — cztery kreski. Na ekranie jazdy osobny kafelek pod imieniem kierowcy i czasem sesji: kreski i obok ping w ms (ta sama średnia z 8 ostatnich pomiarów, czyli z ok. 2 s; liczba odświeża się raz na sekundę, np. „24 MS”); przy 4 i 3 kreskach liczba jest biała, przy 2 żółta, przy 1 czerwona, a kafelek ma wtedy czerwony pasek z boku. Gdy aplikacja nie ma aktualnego pomiaru pingu (np. po utracie połączenia), zamiast liczby jest „— MS”. Po utracie łącza (ok. 1 s bez telemetrii) wszystkie kreski są zgaszone, a kafelek ma czerwone tło (makieta 06) — od razu, zanim pojawi się okienko CONNECTION LOST; 1 czerwona kreska przy braku telemetrii dotyczy krótszej przerwy, od ok. 0,5 s do ok. 1 s. Na kafelku CONNECTION na ekranie głównym są same kreski. Aplikacja liczy go z danych, które już ma: RSSI z telemetrii, ping (średnia z 8 ostatnich pomiarów, żeby wskaźnik nie skakał przy zwykłych wahaniach WiFi) i czas od ostatniej ramki telemetrii. Brak telemetrii dłużej niż ok. 0,5 s zawsze daje 1 kreskę. W pozostałych przypadkach wskaźnik pokazuje najwyższy poziom, którego oba warunki (RSSI i ping) są spełnione — czyli decyduje gorszy z dwóch pomiarów:
  - 4 kreski — auto blisko telefonu, bez przeszkód: RSSI ≥ ok. −55 dBm i ping ≤ ok. 30 ms;
  - 3 kreski — normalna jazda w pomieszczeniu: RSSI ≥ ok. −65 dBm i ping ≤ ok. 50 ms;
  - 2 kreski — auto daleko albo za ścianą, obraz może się przycinać: RSSI ≥ ok. −75 dBm i ping ≤ ok. 100 ms;
  - 1 kreska (czerwona) — blisko utraty łącza: RSSI < ok. −75 dBm albo ping > ok. 100 ms albo brak telemetrii dłużej niż ok. 0,5 s.

  Progi to stałe do dobrania w testach (sekcja 12) [SZACUNEK]. Spodziewane warunki, z których wynikają: przy telefonie (do ok. 3 m) RSSI ok. −30…−50 dBm, w pomieszczeniu (ok. 3–10 m) ok. −45…−65 dBm, za ścianą lub dalej ok. −65…−80 dBm; ping w sieci lokalnej typowo ok. 5–30 ms, z chwilowymi skokami przy strumieniu wideo — o ile oszczędzanie energii WiFi w ESP32 jest wyłączone (sekcja 6). Wskaźnik tylko informuje kierowcę i niczego nie blokuje; o utracie łącza decyduje osobny próg, ok. 1 s bez telemetrii (sekcja 12).
- **QUIT** — kończy sesję i wraca do ekranu głównego (Home). Nie zamyka aplikacji: iOS na to nie pozwala (Apple nie udostępnia do tego API, a wymuszone zamknięcie wygląda dla użytkownika jak awaria).
- **Kamera** — przełącznik CAMERA ON/OFF w Drive settings. Przy OFF aplikacja nie otwiera strumienia, a w miejscu obrazu jest napis CAMERA OFF (makieta 05); sterowanie działa normalnie. **Gdy kamera jest włączona, ale strumień nie działa** — nie da się go otworzyć albo połączenie z kamerą się zerwie (WebView zgłasza błąd przez `onError` / `onHttpError`) — w miejscu obrazu pojawia się napis **CAMERA CONNECTION LOST** (makieta 05A), żeby kierowca nie pomylił tego z kamerą wyłączoną w ustawieniach (CAMERA OFF), a aplikacja co ok. 3 s próbuje otworzyć strumień ponownie (najpierw zamyka poprzednie połączenie, sekcja 5); gdy się uda, obraz wraca sam. Sterowanie działa normalnie, a problem z kamerą nigdy nie wywołuje CONNECTION LOST. Obraz zamrożony bez błędu (połączenie trwa, ale nowe klatki nie przychodzą) nie jest wykrywany — wtedy kierowca może wyłączyć kamerę. Czy WebView zgłasza błąd także przy zerwaniu w trakcie strumienia, trzeba sprawdzić (sekcja 12). Wyłączona kamera to też mniej ruchu w sieci WiFi, co może poprawić stabilność sterowania.
- **Po wejściu na ekran jazdy** stan jest domyślny: moc 0, koła prosto (drążek na środku, więc kierunkowskazy nie migają), tempomat wyłączony, **podświetlenie wyłączone**. Aplikacja wysyła ten stan do pojazdu. **E-STOP-u aplikacja po wejściu nie wysyła** — przycisk pokazuje stan z telemetrii (`es`), tak jak po odzyskaniu połączenia (niżej). Przykład: łącze zrywa się w trakcie jazdy, failsafe włącza E-STOP, kierowca wychodzi przez QUIT, a gdy łącze wróci, znowu wchodzi na ekran jazdy — E-STOP jest dalej włączony i kierowca zwalnia go przytrzymaniem. Wysłanie zwolnienia po wejściu zwolniłoby zatrzask bez wiedzy kierowcy. Po włączeniu zasilania pojazd też ma podświetlenie wyłączone — włącza je przycisk LED na ekranie jazdy albo podgląd na ekranie Light & sound (sekcja 4). Koniec sesji jazdy wyłącza podświetlenie (sekcja 7).
- **Stan po odzyskaniu połączenia na ekranie jazdy** (RETRY albo samoczynnie): moc, skręt i tempomat wracają do stanu domyślnego, a **podświetlenie wraca do stanu sprzed utraty połączenia** — aplikacja pamięta stan przycisku LED i wysyła go do pojazdu (`act led`). **E-STOP-u aplikacja po połączeniu nie wysyła** — przycisk pokazuje stan z telemetrii (`es`). Jeśli pojazd jechał (ostatnia ramka `drv` miała `g` ≠ 0), firmware po ok. 1 s bez `drv` sam włączył E-STOP (failsafe, sekcja 6), więc po połączeniu jest on włączony, a kierowca zwalnia go przytrzymaniem, jak zwykle. E-STOP włączony przed utratą łącza też zostaje włączony. Gdy pojazd w międzyczasie się zrestartował, zatrzask jest wyłączony — moc i tak wynosi 0, więc auto ruszy dopiero po naciśnięciu pedału. Jeśli aplikacja połączy się, zanim regulator się uzbroi (ok. 4 s po włączeniu zasilania), przycisk E-STOP przez ten czas świeci i gaśnie sam (sekcja 6).
- **Podświetlenie przy utracie połączenia.** Gdy połączenie z aplikacją zniknie, firmware sam gasi taśmę (sekcja 6) — niezależnie od ekranu, także gdy aplikacja przejdzie w tło. Po ponownym połączeniu taśma zapala się tylko wtedy, gdy powinna: na ekranie jazdy, jeśli przycisk LED był włączony, albo gdy użytkownik jest na ekranie Light & sound (podgląd). Na pozostałych ekranach zostaje zgaszona (synchronizacja, sekcja 7).

## 4. Funkcje pojazdu i ich obsługa w aplikacji

### Ekran jazdy (orientacja pozioma)

**Skręt** — stopniowy: kąt kół jest proporcjonalny do wychylenia gałki drążka albo przechyłu telefonu (małe wychylenie = lekki skręt, maksymalne = pełny skręt). Dwa tryby (wybór w ustawieniach jazdy); logika trybów działa tylko w aplikacji — pojazd dostaje zawsze wartość `s` od −100 (pełny w lewo) do 100 (pełny w prawo), sekcja 9.

- **STICK** — okrągły drążek po lewej stronie ekranu. Liczy się tylko wychylenie w poziomie: w strefie martwej wokół środka `s` = 0, dalej `s` rośnie liniowo od 0 na skraju strefy martwej do ±100 na krawędzi drążka (bez skoku za strefą martwą). Gałka nie wychodzi poza obręcz drążka; po puszczeniu wraca na środek = prosto. Ruch w pionie nic nie robi. Strefa martwa w sekcji 12.
- **GYRO** — skręt przechyłem telefonu jak kierownicą. Telefon trzymany poziomo (dłuższa krawędź równolegle do ziemi) = prosto. W strefie martwej (ok. 3°) `s` = 0, dalej `s` rośnie liniowo do ±100 przy przechyle ok. 30°; większy przechył nadal daje ±100. Odczyt jest lekko wygładzany (co ramkę `s` przesuwa się tylko o część drogi do nowej wartości, sekcja 12), żeby szum akcelerometru nie powodował drgania serwa (sekcja 12). Przechył liczony względem grawitacji (akcelerometr telefonu), więc pozycja „prosto" jest stała i nie wymaga kalibracji — nie zależy od tego, jak mocno ekran jest odchylony w stronę kierowcy. Ekran jazdy jest zablokowany w **jednej** orientacji poziomej (np. `LANDSCAPE_RIGHT`) — po obróceniu telefonu o 180° przechył w lewo dawałby odwrotny znak i auto skręcałoby w złą stronę.

**Pedały FWD i REV** — rozpędzanie, zwalnianie, hamowanie i jazda wstecz (podsekcja niżej).

**Wskaźnik POWER** — moc wysyłana do silnika w %, gdzie 100 % = limit mocy z profilu. Przy jeździe wstecz pokazuje wartość bez znaku (np. 40 %); kierunku nie pokazuje — pedał świeci tylko pod palcem (sekcja 11). Pojazd nie zna prędkości (sekcja 5).

**CRUISE (tempomat)** — zatrzymuje bieżącą moc i wysyła ją dalej bez trzymania pedału. To utrzymanie mocy, nie prędkości. Działa tylko przy jeździe do przodu: gdy moc wynosi 0 albo jest ujemna (postój, jazda wstecz), przycisk CRUISE jest nieaktywny (wyszarzony) i dotknięcie nic nie robi. Tempomat wyłącza się, gdy: kierowca ponownie dotknie CRUISE, naciśnie FWD (moc dalej rośnie od bieżącej wartości) albo REV (hamowanie), włączy E-STOP, otworzy menu (niżej), aplikacja zejdzie z pierwszego planu (niżej), zadziała auto-stop przed przeszkodą albo aplikacja przez ok. 1 s nie dostanie telemetrii (sekcja 3). Przy pedałach liczy się naciśnięcie, a nie trzymanie: tempomat włączony przy trzymanym FWD zostaje, moc stoi w miejscu, a po puszczeniu FWD auto jedzie dalej. Tak samo jest przy trzymanym REV: CRUISE dotknięty w trakcie hamowania zatrzymuje moc na bieżącej wartości i ją utrzymuje — liczy się tylko to, że moc jest dodatnia. Tempomat nie włącza się potem sam — kierowca włącza go ponownie dotknięciem CRUISE. Przy włączonym tempomacie działa automatyczne zatrzymanie przed przeszkodą z przodu (niżej).

**E-STOP** — ręczny wyłącznik jazdy: dopóki jest włączony, pojazd nie może jechać (moc 0, gaz zablokowany w obu kierunkach). Blokada jest pamiętana w firmware (zatrzask), a nie tylko w aplikacji, więc działa nawet wtedy, gdyby aplikacja przez błąd wysłała gaz. Włączenie E-STOP wyłącza tempomat. Gdy jest aktywny, wskaźnik pokazuje 0 %, a pedały i CRUISE są nieaktywne. Włączenie i zwolnienie przytrzymaniem przez ok. 1 s (sekcja 12), żeby E-STOP nie włączył się przypadkiem; krótsze dotknięcie nic nie robi. W trakcie przytrzymania czerwone wypełnienie przycisku przy włączaniu rośnie od lewej do prawej, a przy zwalnianiu maleje od prawej do lewej; puszczenie przed czasem przywraca stan sprzed przytrzymania. Po przytrzymaniu aplikacja wysyła `act estop`, a przy włączaniu od razu zeruje moc i puszcza pedał. Koszt: w nagłej sytuacji E-STOP zadziała dopiero po ok. 1 s przytrzymania. Przycisk świeci według stanu E-STOP z telemetrii (`es`), a nie według dotknięcia, więc zapala się i gaśnie z opóźnieniem do jednej ramki telemetrii (ok. 0,1 s). Pedały przy włączonym E-STOP nie działają — także pedał trzymany w chwili włączenia — więc po zwolnieniu E-STOP trzeba nacisnąć pedał ponownie. Przy włączonym E-STOP **skręt i klakson działają dalej i nie są wyszarzone**; przycisk LED też działa, a kierunkowskazy dalej migają przy skręcie (jeśli są włączone w Drive settings). Firmware włącza E-STOP także sam, gdy pojazd jedzie, a przez ok. 1 s nie przyjdzie ramka `drv` (failsafe, sekcja 6) — po ponownym połączeniu przycisk jest wtedy włączony, a kierowca zwalnia go przytrzymaniem (sekcja 3).

**Menu w trakcie jazdy** — otwarcie menu na ekranie jazdy natychmiast **zeruje moc** (bez stopniowego zwalniania), **prostuje koła** i **wyłącza tempomat**, bo kierowca nie ma wtedy dostępu do pedałów ani drążka. **E-STOP i podświetlenie (LED) zostają w stanie sprzed otwarcia menu** — menu ich nie włącza ani nie wyłącza. Dopóki menu jest otwarte, aplikacja dalej wysyła ramki `drv` z `g` = 0, `s` = 0 i `c` = 0 (w trybie GYRO przechył telefonu jest wtedy ignorowany), więc sesja trwa. Menu zamykają BACK TO DRIVING, ✕ i dotknięcie przyciemnionego tła (jak w menu 09). Po powrocie moc jest 0, tempomat wyłączony, a skręt znowu działa z drążka albo przechyłu. Żeby ruszyć, kierowca naciska pedał (a jeśli E-STOP był włączony — najpierw go zwalnia przytrzymaniem).

**Aplikacja schodzi z pierwszego planu w trakcie jazdy** (Centrum sterowania, zminimalizowanie, blokada ekranu) — dzieje się to samo co przy otwarciu menu: moc 0, koła prosto, tempomat wyłączony, a po powrocie trzeba nacisnąć pedał ponownie. Kierowca nie ma wtedy dostępu do pedałów, a przy otwartym Centrum sterowania połączenie trwa, więc bez tego auto jechałoby dalej z mocą tempomatu. Zminimalizowanie i blokada ekranu dodatkowo zamykają połączenie (sekcja 6).

**HORN** — klakson: dźwięk wybrany w profilu.

**LED** — włącza i wyłącza podświetlenie podwozia (taśmę WS2813); kolor i jasność pochodzą z profilu. Dostępny w obu trybach skrętu. Po wejściu na ekran jazdy wyłączone; w czasie braku połączenia taśma jest zgaszona, a po odzyskaniu połączenia w trakcie jazdy — taki stan jak przed utratą połączenia (sekcja 3); otwarcie menu go nie zmienia; koniec sesji wyłącza podświetlenie (sekcja 7).

**Kamera** — obraz z kamery, napis CAMERA OFF, gdy kamera jest wyłączona w Drive settings, albo CAMERA CONNECTION LOST, gdy jest włączona, ale strumień nie działa (sekcja 3).

**Kierunkowskazy** — automatyczne, bez przycisków na ekranie jazdy. Gdy pojazd wyraźnie skręca (|`s`| w ramce `drv` ≥ ok. 30), firmware miga kierunkowskazem po tej stronie; gdy skręt spadnie poniżej ok. 20 (np. koła wracają na prosto), kierunkowskaz gaśnie. Dwa progi (histereza) sprawiają, że drobne korekty toru nie włączają kierunkowskazu, a przy skręcie bliskim progu nie miga on na zmianę (sekcja 12). Działa w obu trybach skrętu, także przy włączonym E-STOP, a przy failsafe gaśnie razem z powrotem kół na prosto. Przełącznik BLINKERS OFF/ON w Drive settings (zapisywany w profilu, pole `blk` w `cfg`) wyłącza tę funkcję. Logika jest w firmware, bo firmware i tak zna skręt — aplikacja nie wysyła osobnych poleceń.

**Reflektory i światła tylne** — bez przycisków, sterowane automatycznie przez firmware: reflektory świecą stale, światła tylne tylko podczas jazdy wstecz (moc ujemna). Pojazd nie ma świateł stop.

### Pedały FWD i REV

Aplikacja trzyma jedną wartość: moc od −100 do +100 % (dodatnia = do przodu, ujemna = do tyłu). Pedały nie ustawiają mocy wprost, tylko zmieniają ją stopniowo — to symuluje rozpędzanie i zwalnianie auta. Zachowanie jest symetryczne: dla jazdy wstecz FWD działa tak, jak REV dla jazdy do przodu.

| Stan | Akcja | Efekt |
|---|---|---|
| moc 0 | trzymasz FWD | moc rośnie stopniowo do +100 % (jazda do przodu) |
| moc 0 | trzymasz REV | moc spada stopniowo do −100 % (jazda wstecz) |
| jazda do przodu | trzymasz FWD | moc dalej rośnie do +100 % |
| jazda do przodu | nic nie trzymasz | moc powoli wraca do 0 (zwalnianie) |
| jazda do przodu | trzymasz REV | moc szybciej wraca do 0 i zostaje na 0 (hamowanie) |
| jazda wstecz | trzymasz REV | moc dalej rośnie do −100 % |
| jazda wstecz | nic nie trzymasz | moc powoli wraca do 0 (zwalnianie) |
| jazda wstecz | trzymasz FWD | moc szybciej wraca do 0 i zostaje na 0 (hamowanie) |

- Puszczenie pedału hamowania nie zeruje mocy od razu — moc dalej powoli wraca do 0.
- Naciśnięcie pedału przeciwnego do kierunku jazdy (wskaźnik ≠ 0 %) tylko hamuje: gdy moc dojdzie do 0, zostaje na 0, nawet jeśli pedał jest dalej trzymany. Żeby jechać w stronę tego pedału, trzeba go puścić i nacisnąć ponownie (np. REV: hamowanie → postój → puść → REV → jazda wstecz). O tym, czy pedał hamuje, decyduje moc w chwili naciśnięcia (zaokrąglona jak na wskaźniku), więc przy 0 % REV od razu rusza wstecz. Logika: `isBrakePress` i akcja `'BRAKE'` w `src/drive/pedals.ts`.
- Działa tylko jeden pedał naraz. Gdy jeden jest wciśnięty, dotknięcie drugiego jest ignorowane, dopóki pierwszy nie zostanie puszczony.
- 100 % = limit mocy z profilu (firmware przelicza wartość przez limit).
- Tempo rozpędzania, zwalniania i hamowania to stałe w kodzie aplikacji (sekcja 12). Liczy to aplikacja przy każdej ramce `drv` (co 50 ms); wskaźnik POWER pokazuje dokładnie to, co jest wysyłane.
- E-STOP, otwarcie menu, zejście aplikacji z pierwszego planu, failsafe, brak telemetrii przez ok. 1 s (sekcja 3) i auto-stop (tylko moc do przodu) zerują moc natychmiast, bez stopniowego zwalniania.
- To jest moc wysyłana do silnika, nie zmierzona prędkość. Rzeczywista prędkość podąża za mocą tylko w przybliżeniu (zależy od nawierzchni i akumulatora).

### Tryb regulatora: Fwd/Rev

Regulator pracuje w trybie Fwd/Rev, ustawianym zworką (fabrycznie jest Fwd/Br/Rev, więc zworkę przestawia się przy montażu). W tym trybie sygnał ujemny od razu oznacza jazdę wstecz, bez osobnego hamulca regulatora i bez „podwójnego dotknięcia" — to, co wysyła aplikacja, jest dokładnie tym, co robi silnik. Przy trzymanym pedale moc nie przechodzi przez 0: hamowanie kończy się na 0, a jazda w drugą stronę wymaga nowego naciśnięcia (wyżej). Jeśli auto jeszcze się wtedy toczy, ujemna moc najpierw je łagodnie hamuje, a potem rusza do tyłu — płynnie, bo moc zmienia się stopniowo. Przy pierwszym uruchomieniu regulator wymaga kalibracji zakresu gazu wg instrukcji Hobbywing.

**Dlaczego nie fabryczny Fwd/Br/Rev.** W tym trybie pierwszy sygnał ujemny tylko hamuje, a do tyłu rusza dopiero drugi, po powrocie do neutrum ([instrukcja WP-1060](https://www.manua.ls/hobbywing/quicrun-wp-1060/manual)). Kodu by to nie skróciło, bo zasadę „hamuj do 0, puść, naciśnij ponownie” i tak liczy aplikacja (wskaźnik POWER, rozróżnienie hamowania i cofania), a doszłyby problemy:

- po jeździe do przodu pierwsze naciśnięcie REV na stojącym aucie nic by nie zrobiło — trzeba by nacisnąć drugi raz;
- hamowanie i cofanie byłyby tym samym ujemnym `g`, więc światła tylne i pikanie włączałyby się też przy hamowaniu, a wskaźnik POWER pokazywałby moc, choć auto zwalnia albo stoi;
- E-STOP i failsafe ustawiają moc 0, a w tym trybie neutrum prawdopodobnie nie hamuje, więc auto by się toczyło [SZACUNEK].

Według nowszej instrukcji Hobbywing w trybie Fwd/Rev regulator hamuje silnikiem w neutrum (drag brake 100 %) [SZACUNEK] — sprawdzić przy pierwszej jeździe (sekcja 12, pkt 12). Jeśli to prawda, koła stają od razu przy mocy 0, a impuls wstecz przy auto-stopie (niżej) może być niepotrzebny. Gdyby hamowanie pedałem było za słabe, najpierw skrócić czas hamowania (`BRAKE_100_0_MS`, sekcja 12), a nie zmieniać tryb.

### Czujniki odległości w czasie jazdy

Czujniki pracują w czasie rzeczywistym w firmware. Aplikacja nie pokazuje odległości na żywo — odległości trafiają tylko do statystyk sesji (sekcja 7). Czujnik #1 (J_TOF1, XSHUT1, 0x30) jest przedni, #2 (J_TOF2, XSHUT2, 0x31) tylny.

**Tył — pikanie przy cofaniu.** Gdy moc jest ujemna, a tylny czujnik widzi przeszkodę blisko, buzzer w pojeździe pika — tym szybciej, im bliżej (jak czujnik parkowania). Pojazd się nie zatrzymuje. Buzzer jest niezależny od DFPlayera, więc działa też przy grającym radiu. Progi to stałe w firmware (sekcja 12).

**Przód — auto-stop tylko przy tempomacie.** Gdy CRUISE jest włączony, a przedni czujnik wykryje przeszkodę bliżej niż próg AUTO-STOP z ustawień jazdy (0–100 cm), pojazd sam się zatrzymuje. Bez tempomatu auto-stop nie działa — kierowca zwalnia sam.

- Decyzję podejmuje firmware, bo ma odczyt czujnika od razu; przez aplikację doszłoby opóźnienie łącza. Dlatego aplikacja przekazuje w ramce `drv`, że tempomat jest włączony (pole `c`).
- **Kiedy działa:** tylko gdy jednocześnie `c` = 1, `g` > 0, E-STOP jest wyłączony i `as` = 0. Failsafe zeruje moc i zapamiętane `c` (sekcja 6), więc auto, które stanęło po utracie łącza na tempomacie, nie szarpnie do tyłu, gdy ktoś podejdzie przed czujnik.
- **Odczyt czujnika:** `-1` (nic w zasięgu) nie zatrzymuje auta — uwaga na porównanie `d1 < stop`, bo `-1` też je spełnia. `null` (błąd czujnika) działa jak przeszkoda: tempomat bez sprawnego czujnika jechałby na ślepo. Próg 0 cm wyłącza auto-stop, także przy błędzie czujnika.
- Zatrzymanie: firmware zeruje moc i daje krótki impuls wstecz, który hamuje auto (sekcja 12), potem neutrum. Jeśli auto jechało bardzo wolno, impuls może je cofnąć o kilka centymetrów — czyli od przeszkody. Impuls trwa do końca: `g` = 0, które aplikacja wysyła zaraz po zatrzymaniu, go nie przerywa. Przerywa go tylko E-STOP.
- Po zatrzymaniu firmware blokuje gaz do przodu (ignoruje dodatnie `g` w ramce `drv`), dopóki aplikacja nie wyśle mocy 0. Jazda wstecz jest w tym czasie dozwolona. Blokada jest potrzebna, bo aplikacja dowiaduje się o zatrzymaniu z opóźnieniem i przez chwilę może jeszcze wysyłać moc tempomatu.
- **Flaga `as` w telemetrii:** firmware ustawia `as` = 1 w chwili zatrzymania i `as` = 0, gdy dostanie ramkę `drv` z `g` = 0 — w tym samym momencie zdejmuje blokadę. Czyli `as` = 1 oznacza dokładnie „blokada działa”.
- **Reakcja aplikacji:** dopóki ostatnia telemetria ma `as` = 1, aplikacja przy każdej ramce `drv` wyłącza tempomat i zamiast mocy dodatniej wysyła 0 (od razu, bez stopniowego zwalniania). Moc ujemna (REV) przechodzi bez zmian, bo jazda wstecz jest dozwolona. Dzięki temu `g` = 0 na pewno dotrze do pojazdu i zdejmie blokadę, nawet gdy kierowca cały czas trzyma FWD. Trzymany FWD jest przy tym puszczany i trzeba go nacisnąć ponownie — inaczej zaraz po zdjęciu blokady auto ruszyłoby znowu na przeszkodę, już bez tempomatu, czyli bez auto-stopu. Trzymany REV działa dalej. Po ponownym połączeniu działa to tak samo, bo aplikacja patrzy na bieżącą wartość `as`, a nie na jej zmianę. Wcześniejszy pomysł — wyzerować moc jeden raz, tylko przy zmianie `as` z 0 na 1 — miał błąd: przy trzymanym FWD moc w następnej ramce znowu była dodatnia, więc `g` = 0 mogło w ogóle nie zostać wysłane, a auto stało zablokowane, choć wskaźnik pokazywał rosnącą moc.
- Próg trzeba dobrać z zapasem na drogę zatrzymania, a czujnik widzi tylko wąski stożek na wprost (sekcja 5) [SZACUNEK].

### Personalizacja

- **Podświetlenie (taśma):** 7 gotowych kolorów + jasność w %. Kolor widoczny jako kwadracik przy profilu (ekran Driver profiles).
- **Podgląd podświetlenia na ekranie Light & sound:** po wejściu na ten ekran aplikacja włącza podświetlenie na pojeździe (`act led` z `on` = 1), żeby zmiany koloru i jasności było widać od razu; po wyjściu z ekranu wyłącza je (`on` = 0). Otwarcie menu też liczy się jako wyjście: przy otwartym menu taśma jest zgaszona, a po zamknięciu menu (powrót na Light & sound) zapala się znowu. Gdy połączenie zniknie, firmware gasi taśmę (sekcja 3); gdy wróci, a ekran jest nadal otwarty, podgląd włącza się ponownie (synchronizacja, sekcja 7). Bez połączenia podgląd po prostu nie działa, bez komunikatu.
- **Klakson:** na razie mamy przykładowych 6 dźwięków z karty SD (01 BEEP, 02 TRAM BELL, 03 AIRHORN, 04 DUCK, 05 TRUCK, 06 SIREN); każdy profil ma wybrany jeden. TEST HORN odtwarza zaznaczony dźwięk na pojeździe, więc działa tylko przy połączeniu z autem.
- **Radio:** lista „stacji" = utwory MP3 na karcie (aktualnie jest to 5 przykładowych pozycji: 01 SKIBIDI67, 02 TIKITIKI PHONK, 03 JAGODAFM, 04 WOJTEK&WOJTEK, 05 PIZZAZKEBABEM — nazwy z makiet). Na początku listy jest pozycja „OFF” (bez numeru) = radio wyłączone. Dotknięcie stacji zaznacza ją i zapisuje w aktywnym profilu, a gdy jest połączenie — od razu włącza ją na pojeździe (dotknięcie „OFF” zatrzymuje radio i zapisuje „OFF”). Bez połączenia wybór zapisuje się normalnie, bez komunikatu, tak jak głośność — tylko nie słychać go od razu; stacja włączy się na pojeździe przy najbliższym połączeniu (synchronizacja, sekcja 7). Po wejściu na ekran Radio zaznaczona jest stacja zapisana w profilu. NOW PLAYING i ikonka korektora przy stacji pokazują to, co faktycznie gra na pojeździe (pole `r` w telemetrii, sekcja 9); gdy nic nie gra albo nie ma połączenia — „—”.
- **Głośność — jedna wartość w dwóch miejscach.** Suwak na ekranie Light & sound i na ekranie Radio zmienia tę samą wartość, bo DFPlayer ma jedną głośność. Skala 0–30.

### Telemetria (pojazd → aplikacja)

- odległość z czujnika przedniego i tylnego (cm), z rozróżnieniem trzech stanów: zmierzona odległość / nic w zasięgu / błąd czujnika — do statystyk sesji
- siła sygnału WiFi (RSSI) między głównym ESP32 a iPhonem
- temperatura chipu ESP32 — mikrokontrolera, nie silnika ani regulatora
- flagi stanu: E-STOP aktywny (`es`); blokada gazu do przodu po zatrzymaniu przez auto-stop (`as`, sekcja 4)
- stan radia: numer odtwarzanego utworu albo cisza — do napisu NOW PLAYING na ekranie Radio

### Dane mierzone przez aplikację

- czas od ostatniej ramki telemetrii — główny wskaźnik czy połączenie jest aktywne
- ping (RTT) i jitter — z wymiany ping/pong (w podsumowaniu sesji; ping także we wskaźniku jakości łącza, sekcja 3)
- **jitter** = różnica między dwoma kolejnymi pomiarami pingu, bez znaku: `jitter = abs(ping[n] - ping[n-1])` (np. pingi 24 ms i 31 ms → jitter 7 ms). Pierwszy pomiar pingu w sesji nie daje jittera. Min / średnia / max jittera w podsumowaniu sesji są liczone z tych wartości
- stan strumienia wideo (działa / błąd — wtedy napis CAMERA CONNECTION LOST, sekcja 3)

## 5. Ograniczenia, które kształtują interfejs

Pojazd nie ma: czujnika prędkości ani obrotów, IMU/żyroskopu, pomiaru napięcia akumulatora, telemetrii regulatora, tylnej kamery, zegara czasu rzeczywistego, komputera pokładowego.

- **Brak pomiaru prędkości.** Pojazd zna wyłącznie zadaną moc. Aplikacja nie pokazuje km/h, m/s ani dystansu — jedynie moc (POWER, w telemetrii AVG. POWER).
- **Brak IMU w pojeździe.** Tryb GYRO korzysta z czujników telefonu.
- **Brak pomiaru napięcia akumulatora.** Aplikacja nie pokazuje stanu baterii. Przy rozładowanym akumulatorze LVC regulatora może odciąć silnik, choć łącze działa — aplikacja tego nie wykryje.
- **Wideo.** MJPEG z Xiao, realistycznie 10–20 fps w VGA [SZACUNEK], opóźnienie do zmierzenia. W React Native strumień wyświetla się przez WebView (komponent `Image` nie obsługuje strumienia multipart). Serwer kamery (własny, uproszczony program wzorowany na przykładzie CameraWebServer, bez strony WWW — podrozdział 5.8 pracy) udostępnia strumień na porcie 81 (`/stream`), a na porcie 80 pojedyncze zdjęcie (`/capture`) i stan (`/status`, JSON z polami `cam`, `stream`, `rssi`); obsługuje jeden strumień naraz — aplikacja nie otwiera dwóch podglądów jednocześnie, a przy ponownym łączeniu zamyka stare połączenie. Awaryjnie można odpytywać `/capture` (niższy fps, zwykły `Image`).
- **Czujniki ToF (VL53L0X, Pololu 2490).** Zasięg do 2 m wg producenta; w trybie domyślnym typowo ok. 1,2 m, w słońcu krócej, kilka cm niepewne [SZACUNEK]. Pole widzenia — wąski stożek ok. 25°. W statystykach aplikacja pomija odczyty „nic w zasięgu" i „błąd czujnika".
- **Jedna kamera przednia.** Przy cofaniu ostrzega pikanie buzzera.
- **Brak zegara w pojeździe.** Znaczniki czasu nadaje aplikacja.

## 6. Firmware

### Do zrobienia przed integracją z aplikacją

- architektura nieblokująca
- wyłączone oszczędzanie energii WiFi na obu płytkach (`WiFi.setSleep(false)`). Domyślnie ESP32 usypia radio między sygnałami beacon i odbiera dane z opóźnieniem do jednego okresu DTIM punktu dostępowego — to podnosi ping i może wyzwalać failsafe (ok. 1 s, sekcja 12) mimo dobrego sygnału. Kosztem jest kilkadziesiąt mA większego poboru, pomijalne przy silniku
- połączenie z hotspotem iPhone'a ze stałym adresem IP (sekcja 3), samodzielny powrót do hotspotu po utracie zasięgu i serwer WebSocket
- failsafe — brak ramki `drv` przez ok. 1 s ustawia moc na 0, **prostuje koła** (serwo na środek) i zeruje zapamiętane `c` (warunki auto-stopu, sekcja 4), żeby pojazd nie jechał „ostatnią komendą"; jeśli ostatnia ramka `drv` miała `g` ≠ 0 (pojazd dostawał moc), firmware **włącza też E-STOP** (ten sam zatrzask co `act estop`, sekcja 4). Aplikacja kończy sesję jazdy ramką z `g` = 0 i dopiero potem przestaje wysyłać `drv` (sekcja 7), więc zwykłe wyjście z ekranu jazdy E-STOP-u nie włącza. Czas od ostatniej ramki trzeba sprawdzać w każdym obiegu pętli (`millis()`), a nie np. raz na sekundę — inaczej failsafe włącza się z opóźnieniem nawet o cały odstęp między sprawdzeniami. Po włączeniu zasilania zatrzask E-STOP jest wyłączony. Niezależnie regulator ma własne zabezpieczenie na zanik sygnału PWM (np. przy restarcie ESP32)
- E-STOP z zatrzaskiem (sekcja 4)
- pikanie buzzera przy cofaniu na podstawie tylnego czujnika (sekcja 4)
- auto-stop przed przeszkodą z przodu przy włączonym tempomacie (sekcja 4)
- światła automatyczne: reflektory stale (GPIO17), światła tylne przy jeździe wstecz (GPIO18)
- kierunkowskazy automatyczne: miganie (GPIO15/16) po stronie skrętu z `drv.s` (włączenie przy |`s`| ≥ ok. 30, wyłączenie poniżej ok. 20), gdy włączone w `cfg.blk`
- serwo skrętu: `s` −100…100 przeliczane liniowo na 1250…1750 µs (`1500 + s × 2,5`)
- włączanie/wyłączanie podświetlenia na polecenie aplikacji
- zamykanie martwego połączenia: brak jakiejkolwiek wiadomości od aplikacji przez ok. 1 s → firmware sam zamyka połączenie WebSocket (aplikacja wysyła `ping` co ok. 0,25 s na każdym ekranie, sekcja 9). Odliczanie zaczyna się od nawiązania połączenia — samo połączenie liczy się jak wiadomość, inaczej nowy klient mógłby zostać rozłączony, zanim cokolwiek wyśle
- gaszenie podświetlenia po zamknięciu połączenia WebSocket (przez aplikację, przez zerwanie albo przez firmware po 1 s ciszy). Nowe połączenie zaczyna ze zgaszoną taśmą, a zamknięcie starego, które ono zastąpiło, już jej nie gasi — inaczej spóźnione zamknięcie zgasiłoby taśmę, którą aplikacja zaraz po połączeniu zapaliła (`act led`, sekcja 7)
- ograniczenie maksymalnej jasności taśmy WS2813
- obsługa DFPlayera: foldery, advert dla klaksonu przy grającym radiu, stan odtwarzania przez UART, wysyłany w telemetrii (pole `r`, sekcja 9)
- zapis ustawień do NVS z opóźnieniem po ostatniej zmianie

### Budowa firmware (projekt z rozdziału 5 pracy)

Kodu firmware nie ma w tym repozytorium — poniższy opis pochodzi z rozdziału 5 pracy. Wartości stałych są w sekcji 12. Gdy firmware wyjdzie inaczej, poprawić i ten opis, i pracę.

- **Dwa zadania FreeRTOS** o tym samym priorytecie. Główne (rdzeń 1): WebSocket i protokół, czujniki, sterowanie, napęd, światła, buzzer. Peryferyjne (rdzeń 0): DFPlayer, taśma WS2813, zapis do NVS — to operacje wolne, które w pętli głównej opóźniałyby failsafe.
- **Moc:** `g` z ramki `drv` × limit z profilu / 100, a potem ograniczenie stałą `HARD_CAP_PCT`, niezależną od profilu.
- **Uzbrajanie regulatora:** po włączeniu zasilania firmware przez chwilę wysyła neutrum i wymusza moc 0, więc pedały w tym czasie nie działają. Skręt działa od razu. Telemetria ma wtedy `es` = 1, choć zatrzask E-STOP jest wyłączony: aplikacja trzyma moc 0, a przycisk E-STOP świeci i gaśnie sam. Bez tego wskaźnik POWER rósłby przy stojącym aucie, a po uzbrojeniu auto ruszyłoby od razu z nabraną mocą.
- **Czujniki odległości** pracują w trybie ciągłym. `d1` / `d2` = `-1`, gdy pomiar się nie udał (np. brak echa) albo odległość przekracza próg; `null`, gdy czujnik się nie uruchomił albo ostatni odczyt jest za stary.
- **Radio** gra wybrany utwór w pętli, aż dostanie `act radio` z `n` = 0 albo z innym numerem. Numer, który już gra, nic nie zmienia — utwór nie zaczyna się od nowa.

### Konsekwencje dla aplikacji

- Ramki sterujące wysyłane w stałym tempie (ok. 20 Hz), nawet gdy wartości się nie zmieniają — służą jednocześnie jako sygnał obecności. W tym samym rytmie aplikacja przelicza moc według tabeli pedałów.
- W React Native timery działają w wątku JavaScript. Ciężka praca w tym samym czasie (np. zapis każdej ramki telemetrii do SQLite) może opóźnić wysyłkę i wyzwolić failsafe. Ekran jazdy ma być lekki, a zapisy do bazy grupowane.
- Pętla `drv` nie używa `setInterval`: na iPhonie przy ruchu palca wychodziło ok. 17 ramek/s, bo spóźnienia tyknięć się sumowały (A7). Każdą ramkę planuje `setTimeout` względem stałego rozkładu (start + n × 50 ms), więc spóźniona ramka skraca czekanie na następną.
- Gdy aplikacja schodzi z pierwszego planu, ekran jazdy od razu wysyła moc 0 i skręt 0 (sekcja 4). Po przejściu w tło (zminimalizowanie, blokada ekranu) aplikacja zamyka połączenie i przestaje wysyłać ramki. Ramka z mocą 0 zwykle zdąży wyjść wcześniej, więc auto staje od razu, a E-STOP się nie włącza. Jeśli nie zdąży, failsafe zatrzyma auto po ok. 1 s i włączy E-STOP. Na ekranie jazdy blokujemy wygaszanie ekranu.
- Przy wideo w tej samej sieci sporadyczne przerwy w ramkach są możliwe; każda dłuższa niż ok. 1 s zatrzyma jadące auto i włączy E-STOP — timeout do dostrojenia w testach (sekcja 12) [SZACUNEK].

## 7. Dane i persystencja

- **SQLite w aplikacji** — profile kierowców (w tym stacja radia wybrana na ekranie Radio) i historia sesji. NOW PLAYING nie pochodzi z bazy, tylko z telemetrii (`r`)
- **NVS na ESP32** — kopia ustawień aktywnego profilu, żeby pojazd zachowywał konfigurację po restarcie bez czekania na telefon. Gdy NVS jest pusta (pierwsze uruchomienie), obowiązują wartości domyślne z tabeli niżej

### Profil kierowcy

Profil obejmuje wszystko z ekranów Drive settings, Light & sound i Radio:

| Pole | Zakres | Gdzie działa | Domyślnie |
|---|---|---|---|
| nazwa | tekst, 1–12 znaków, unikalna (reguły niżej) | aplikacja | wpisywana przy tworzeniu; profil startowy: `DRIVER` |
| tryb skrętu | STICK / GYRO | tylko aplikacja | STICK |
| kamera | ON / OFF | tylko aplikacja | ON |
| kierunkowskazy automatyczne | ON / OFF | firmware | ON |
| limit mocy | 0–100 % | firmware | 30 % |
| próg auto-stopu (tylko przy tempomacie) | 0–100 cm | firmware | 30 cm |
| kolor podświetlenia | 1 z 7 kolorów | firmware | pierwszy z listy (zielony `#639922`) |
| jasność podświetlenia | 0–100 % | firmware | 50 % |
| dźwięk klaksonu | numer pliku 1–6 | firmware | 1 (BEEP) |
| głośność (wspólna dla klaksonu i radia) | 0–30 | firmware | 15 |
| stacja radia | numer utworu 1–5 albo 0 = radio wyłączone | aplikacja wysyła `act radio` (sekcja 9) | 0 (OFF) |

**Wartości domyślne** dostaje każdy nowy profil oraz profil startowy. Dobrane ostrożnie: niski limit mocy i STICK na pierwszą jazdę, radio wyłączone, żeby po połączeniu nic nie zaczęło grać niespodziewanie.

**Profil startowy:** przy pierwszym uruchomieniu (pusta baza) aplikacja tworzy profil `DRIVER` z wartościami domyślnymi i ustawia go jako aktywny. Dzięki temu od początku istnieje co najmniej jeden profil (reguła usuwania niżej). Nazwę można potem zmienić jak w każdym profilu.

### Zarządzanie profilami

- **Aktywacja:** dotknięcie karty profilu go zaznacza; na dole pojawia się przycisk „USE THIS PROFILE", który ustawia zaznaczony profil jako aktywny (znacznik ACTIVE). Przycisk nie pojawia się, gdy zaznaczony jest profil już aktywny. Po aktywacji aplikacja od razu wysyła ustawienia profilu do pojazdu (`cfg` i stację radia).
- **Nowy profil:** okno z nazwą; pozostałe pola dostają wartości domyślne (tabela wyżej).
- **Reguły nazwy** (przy tworzeniu i edycji): spacje na początku i końcu są obcinane, a litery zamieniane na wielkie; nazwa nie może być pusta, ma najwyżej 12 znaków (pole tekstowe nie pozwala wpisać więcej) i nie może powtarzać nazwy innego profilu. Duplikaty porównujemy bez rozróżniania wielkości liter. Przy niepoprawnej nazwie (także przy duplikacie) przycisk CREATE / SAVE jest po prostu nieaktywny — bez dodatkowego komunikatu.
- **Edycja:** ikona ołówka otwiera okno z nazwą — edycja zmienia tylko nazwę. Parametry jazdy, światła i dźwięku zmienia się na ekranach Drive settings, Light & sound i Radio (dla aktywnego profilu).
- **Usuwanie:** ikona kosza, z oknem potwierdzenia. Aktywnego profilu nie można usunąć (brak ikony kosza) — zawsze istnieje co najmniej jeden profil.
- Sesje usuniętego profilu zostają w historii — sesja przechowuje nazwę kierowcy jako tekst.

### Zapisywanie ustawień

- **Autozapis, bez przycisku SAVE.** Ekrany Drive settings, Light & sound i Radio nie mają przycisku SAVE. Każda zmiana od razu zapisuje się w aktywnym profilu (SQLite) i, gdy jest połączenie, od razu trafia do pojazdu (`cfg`; stacja radia przez `act radio`), żeby było widać i słychać efekt.
- Suwaki (moc, auto-stop, jasność, głośność) zapisują i wysyłają wartość po puszczeniu palca, a nie przy każdym ruchu — mniej zapisów do bazy i mniej ramek w sieci.
- Bez połączenia zmiana też się zapisuje, bez żadnego okienka — pojazd dostanie ustawienia przy najbliższym połączeniu (synchronizacja, niżej).
- Nie ma „anuluj”: żeby cofnąć zmianę, ustawia się poprzednią wartość ręcznie.
- Okna New profile i Edit profile (nazwa) mają przyciski CREATE / SAVE — autozapis dotyczy tylko trzech ekranów ustawień.
- Firmware zapisuje ustawienia do NVS z opóźnieniem po ostatniej zmianie, żeby przy kilku szybkich zmianach z rzędu (np. przeklikiwanie kolorów albo przełączników) zapisać pamięć flash raz, a nie przy każdej zmianie — flash ma ograniczoną liczbę cykli zapisu, a sam zapis chwilę trwa.

### Synchronizacja po połączeniu

- Po każdym połączeniu aplikacja wysyła do pojazdu ustawienia aktywnego profilu (`cfg` ze wszystkimi polami); pojazd je stosuje i zapisuje w NVS.
- Podświetlenie: po każdym połączeniu aplikacja wysyła też `act led` zgodnie z bieżącym ekranem: na ekranie jazdy — zapamiętany stan przycisku LED (sekcja 3), na ekranie Light & sound — włączone (podgląd), na pozostałych ekranach — wyłączone. Po utracie połączenia firmware sam gasi taśmę (sekcja 6), a to polecenie zapala ją z powrotem tylko tam, gdzie powinna świecić.
- Radio: po wysłaniu `cfg` aplikacja czeka na najbliższą ramkę telemetrii i wysyła `act radio` ze stacją z profilu, chyba że ta stacja już gra — dzięki temu utwór nie zaczyna się od nowa po chwilowej utracie łącza. „Już gra” znaczy: `r` jest równe tej stacji i ostatnia stacja wysłana w tym połączeniu (jeśli jakąś wysłano) też. Samo `r` nie wystarcza, bo telemetria spóźnia się za poleceniami: przy szybkim przełączeniu 1 → 2 → 1 `r` ma jeszcze wartość 1, choć auto dostało już polecenie 2. Ta sama reguła działa po każdej zmianie stacji na ekranie Radio.
- Ustawień `cfg` aplikacja nie porównuje z tym, co pojazd ma zapisane w NVS — zawsze wysyła je w całości i nic nie pokazuje użytkownikowi. Źródłem prawdy jest aktywny profil w aplikacji. Jedynym porównaniem jest radio (punkt wyżej), i to tylko po to, żeby nie zaczynać grającego utworu od nowa.

### Sesja jazdy

Sesja trwa od wejścia na ekran jazdy (przyciskiem DRIVE na ekranie Home) do wyjścia z niego — przez menu do innego ekranu albo przyciskiem QUIT w okienku CONNECTION LOST (sekcja 3). Samo otwarcie menu i powrót przyciskiem BACK TO DRIVING nie kończą sesji (otwarcie menu zeruje moc, prostuje koła i wyłącza tempomat — sekcja 4). Utrata i odzyskanie połączenia też nie kończą sesji — czas liczy się dalej, a w czasie przerwy po prostu nie ma nowych pomiarów do statystyk. Przy końcu sesji aplikacja wysyła moc 0 i skręt 0 (koła prosto, więc kierunkowskazy gasną), wyłącza tempomat i podświetlenie (`act led` z `on` = 0), a dopiero potem przestaje wysyłać ramki `drv` — nie polega wyłącznie na failsafe. **Wyjątek: QUIT w okienku CONNECTION LOST** — wtedy zwykle nie ma połączenia, więc nic nie wychodzi; jeśli jest jeszcze otwarte, a nie przychodzi tylko telemetria, aplikacja wysyła to samo co przy zwykłym końcu sesji i jest to nieszkodliwe. Samo wysłanie nie jest potrzebne: gdy okienko się pojawia, łącza nie ma już od co najmniej 3 s, a failsafe po ok. 1 s bez `drv` zatrzymał auto, wyprostował koła i — jeśli jechało — włączył E-STOP; firmware po ok. 1 s bez wiadomości od aplikacji zamyka też połączenie i gasi taśmę (sekcja 6). Gdy łącze wróci, a użytkownik jest już na Home, synchronizacja i tak wyśle podświetlenie wyłączone (wyżej). Dla każdej sesji aplikacja zapisuje:

- datę, nazwę kierowcy, czas trwania;
- najmniejszą odległość z przodu i z tyłu;
- min / średnią / max dla: mocy (AVG. POWER, %), pingu, jittera (definicja w sekcji 4), RSSI, temperatury ESP.

Statystyki mocy liczone są z wartości bezwzględnej (0–100 %): jazda wstecz liczy się tak samo jak do przodu. Możliwe usunięcie całej historii (z potwierdzeniem). Surowej telemetrii nie zapisujemy co ramkę — min/średnią/max liczymy w pamięci w trakcie sesji i zapisujemy wynik na końcu.

## 8. Stack aplikacji

- React Native + Expo, tylko iOS
- WebSocket (wbudowany w React Native) — sterowanie i telemetria
- `react-native-webview` — strumień MJPEG
- `expo-sqlite` — baza lokalna
- `expo-sensors` — akcelerometr telefonu (tryb GYRO)
- `expo-screen-orientation` (jazda poziomo, reszta pionowo), `expo-keep-awake` (brak wygaszania ekranu podczas jazdy)
- multi-touch na ekranie jazdy — drążek skrętu i pedał jednocześnie dwoma palcami (np. `react-native-gesture-handler`)

Wszystkie te biblioteki działają w Expo Go, więc do pisania i testowania wystarczy Expo Go na iPhonie. Komputer z serwerem deweloperskim (Metro) musi być wtedy podłączony do tego samego hotspotu iPhone'a (albo trzeba użyć trybu tunnel). Osobna aplikacja, która działa bez komputera, to build release: z płatnym kontem Apple Developer (EAS Build) albo z Maca z Xcode. Development build nie wystarczy, bo tak jak Expo Go pobiera kod z Metro.

### Pułapki iOS

- **Dostęp do sieci lokalnej.** Od iOS 14 łączenie z urządzeniami w sieci lokalnej wymaga zgody użytkownika i opisu `NSLocalNetworkUsageDescription`. Expo Go ma go u siebie; w development buildzie trzeba go dodać w `app.json` (`ios.infoPlist`).
- **Połączenia nieszyfrowane (`ws://`, `http://`).** W development buildzie potrzebny jest wyjątek App Transport Security: `NSAppTransportSecurity → NSAllowsLocalNetworking: true` (w `ios.infoPlist`). W Expo Go zwykle działa bez konfiguracji; problem ujawnia się dopiero w buildzie.
- **Gest „trzymaj” przy kilku palcach (`react-native-gesture-handler`).** `usePanGesture` zaczyna się przy dotknięciu, ale aktywuje dopiero po ruchu palca. Na iPhonie 12 Pro pedał naciśnięty bez ruchu i puszczony, gdy drugi palec trzymał drążek, był dalej wciśnięty (auto dostawało moc) — `onFinalize` nieaktywnego gestu nie przyszło przy puszczeniu. Drążek miał ten sam gest. Dlatego pedały i drążek używają `useManualGesture` i zdarzeń dotyku (`onTouchesDown`, `onTouchesMove`, `onTouchesUp`, `onTouchesCancel`), które przychodzą od razu, osobno dla każdego palca. `numberOfTouches` w `onTouchesUp` to liczba palców, które zostały na elemencie (plan Sprintu 2, 2.12). Przy trzymanym pedale nie reagowały też CRUISE (`useTapGesture`) i ☰ (`Pressable`), więc i one, razem z E-STOP, używają `useManualGesture` (plan Sprintu 2, 2.14).
- **`Pressable` i drugi palec.** React Native kończy naciśnięcie `Pressable` dopiero, gdy na ekranie nie ma już żadnego palca, a ruch innego palca (np. kciuka na pedale) bierze za ruch palca na przycisku i anuluje naciśnięcie (sprawdzone w źródle React Native 0.88: `ReactNativeResponder.js`, `Pressability.js`). Dlatego przyciski i tło menu w trakcie jazdy używają `useManualGesture` (`DriveMenu.tsx`). QUIT i RETRY są w `Modal`, który liczy swoje palce osobno, więc wystarcza im `pressRetentionOffset={1000}` — ruch drugiego palca ich wtedy nie anuluje. Skutek uboczny: naciśnięcia tych przycisków nie da się cofnąć, zsuwając z nich palec (tak jak przy ☰).
- **`Modal` z animacją przy szybkim otwieraniu i zamykaniu.** Na iOS może zostać po nim niewidoczna warstwa, która blokuje dotyk w całej aplikacji (otwarte zgłoszenie [React Native #50152](https://github.com/facebook/react-native/issues/50152)). CONNECTION LOST może zniknąć chwilę po pojawieniu się, dlatego `Dialog` ma `animationType="none"`. `FormDialog` (okna 11 i 11A) otwiera i zamyka użytkownik, więc zostaje przy `fade`.
- **Przeciąganie w poziomie a gest wstecz z iOS 26.** Od iOS 26 gest wstecz działa z całej szerokości ekranu (`fullScreenGestureEnabled` w `Stack` domyślnie `true`), a przewijanie i ten gest wygrywają z dotykiem obsługiwanym przez `onResponder…` z React Native — `onResponderTerminationRequest={() => false}` ich nie zatrzymuje. Suwak w ustawieniach wracał przez to do starej wartości, a ekran zaczynał się cofać. Elementy przeciągane w poziomie robimy więc gestami `react-native-gesture-handler`, np. `usePanGesture` z `activeOffsetX` i `failOffsetY` (`SegmentedSlider`, plan Sprintu 2, 2.13).

### Projekt aplikacji (zadanie W1)

| Element | Wersja / ustalenie |
|---|---|
| Expo SDK | 58 (React Native 0.88, React 19.3, TypeScript 6) — Expo Go na iPhonie musi obsługiwać SDK 58 |
| Node.js | wersja LTS, co najmniej 22.13; oboje programiści używają tej samej wersji głównej |
| Repozytorium | `Piotr154/webCar` na GitHubie; aplikacja w katalogu głównym repo |
| Ekrany | `src/app/`, jak w szablonie Expo. Bez `app/` w katalogu głównym — expo-router użyłby tylko jednego z tych folderów |
| Pozostały kod | `src/` (`app`, `components`, `connection`, `drive`, `db`, `state`), import przez alias `@/`, np. `@/components/ScreenStub` |
| Tekst | `src/components/Typography.tsx`: `Heading` (Saira Condensed, wielkie litery, pochylenie `skewX`), `Label` (JetBrains Mono 700, wielkie litery, rozstrzelenie), `Mono` (JetBrains Mono 500). `fontFamily` tylko w `Typography.tsx` i `theme.ts`. Czcionki ładuje `src/app/_layout.tsx`; ekran powitalny zostaje do końca ładowania |
| Motyw | `src/theme.ts`: `colors`, `underglowColors`, `fonts`, `space`, `overlay`. W ekranach i komponentach kolory tylko przez `colors.*`, bez wartości hex. |
| Symulator auta | `tools/mock-car/` (zadanie A2) |
| Formatowanie | Prettier (`singleQuote`), formatowanie przy zapisie w VS Code (`.vscode/settings.json`) |
| `app.json` | `orientation: default` (pion blokuje kod), `userInterfaceStyle: dark`, `supportsTablet: false`, wpisy z „Pułapek iOS” już dodane |

Uruchomienie (szczegóły w `README.md`): `npm install` po każdej zmianie `package.json`, potem `npx expo start`. Biblioteki instalujemy przez `npx expo install <paczka>` (dobiera wersję zgodną z Expo Go), nigdy `npm audit fix --force`.

Doświadczenia z konfiguracji:

- Na iPhonie projekt otworzy się w Expo Go tylko po zalogowaniu na to samo konto Expo na komputerze (`npx expo login`) i w Expo Go — od Expo Go dla SDK 57 zawsze, nie tylko przy tunelu ([dokumentacja Expo](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required/)).
- Gdy telefon nie łączy się z komputerem w tej samej sieci WiFi (np. sieć blokuje ruch między urządzeniami), działa `npx expo start --tunnel`, ale bez symulatora auta: aplikacja dostaje wtedy adres tunelu, a nie komputera. Do pracy z symulatorem podłączyć komputer do hotspotu iPhone'a.
- Expo Go potrzebuje zgody na sieć lokalną (iPhone: Ustawienia → Prywatność i ochrona → Sieć lokalna). Bez niej nie połączy się z Metro ani z ESP32.
- Komunikat `Unable to run simctl` przy `npx expo start` dotyczy symulatora iOS z Xcode — nie używamy go, można ignorować.
- `console.count` z aplikacji nie pojawia się w terminalu Metro, `console.log` tak. Do liczenia renderów: tymczasowy `console.log` w komponencie.
- **React Compiler jest włączony** (`app.json`: `experiments.reactCompiler`). Sam zapamiętuje obliczenia w komponentach, więc wywołanie zwykłej funkcji w renderze, które nie zależy od propsów ani stanu (np. `getPingAvg()`), wykona się tylko przy pierwszym renderze, a potem zawsze zwróci ten sam wynik — nawet gdy ekran przerysowuje się z innego powodu. Takie wartości czytamy w `useEffect`, pętli albo subskrypcji i zapisujemy w stanie (A10: ping na ekranie jazdy).
- **Kolejność funkcji a React Compiler.** Gdy funkcja w komponencie jest użyta wyżej, niż jest zdefiniowana, kompilator bez żadnego komunikatu pomija cały komponent i nic w nim nie zapamiętuje (`Cannot access variable before it is declared`). Dlatego w `drive.tsx` `releaseControls()` stoi przed `useEffectEvent`, które jej używają.
- **Podwójne dotknięcie przycisku nawigacji.** `router.push` wywołany dwa razy otwiera dwa takie same ekrany (dwa ekrany jazdy wysyłałyby ramki `drv` na zmianę), a `router.navigate` tylko jeden. Dlatego DRIVE używa `router.navigate`.

### Stan prac aplikacji — Sprint 1

Zadania i ich opis: plan Sprintu 1 (`context/plan_sprintu_1.md`). A = Piotrek (jazda i łączność), B = Jagoda (profile, ustawienia, wygląd).

| ID | Zadanie | Kto | Stan |
|---|---|---|---|
| W1 | Kickoff i setup projektu | A+B | scalone do `main` (PR #1): projekt, biblioteki, `app.json`, foldery, Prettier, ESLint; uruchomienie u obojga z czystego `git clone` i tablica GitHub Projects — gotowe |
| W2 | Protokół v1 z Wojtasem i Wojtkiem | A+B | gotowe — protokół v1.0 zamrożony, potwierdzony przez Wojtasa i Wojtka (sekcja 9) |
| W3 | Test hotspot + ESP32 + aplikacja | A+B | przeniesione do Sprintu 3 (wcześniej do Sprintu 2): czeka na płytkę główną (zamówiona) i firmware |
| A1 | Typy protokołu i `config.ts` | A | gotowe: `src/connection/protocol.ts` (typy wiadomości z sekcji 9, `parseCarMessage` sprawdza tylko pole `t`), `src/config.ts` (adresy i stałe z sekcji 12; IP symulatora z `Constants.expoConfig.hostUri`) |
| A2 | Symulator auta | A | gotowe: `tools/mock-car/server.js` (Node + `ws`, port 8080, `/ws`): `hello`, `tel` 10 Hz, `pong`, E-STOP i blokada auto-stopu w `drv`, failsafe po 1 s bez `drv` (moc 0, koła prosto, `c` = 0, E-STOP, gdy ostatnie `g` ≠ 0), nowe połączenie zastępuje stare, zamknięcie połączenia po 1 s bez wiadomości (progi sprawdzane co 10 ms) i `LED OFF` po zamknięciu i przy nowym połączeniu; klawisze scenariuszy testowych w `tools/mock-car/README.md` |
| A3 | Moduł łączności | A | gotowe (test z symulatorem na iPhonie): `src/connection/connection.ts` — `startConnection()` (wołana raz w `_layout.tsx`, flaga `started` przeciw Fast Refresh), ponowne łączenie co 1 s, status `online` / `offline` co 250 ms (gniazdo otwarte i telemetria młodsza niż 1 s), `send`, `retryNow`, `onTelemetry`, `onStatusChange`; zamknięcie w tle, ponowne łączenie po powrocie z `background`. Zdarzenia starego gniazda odrzuca `socket !== ws`. Od v2.70 `dropDeadSocket()` co 250 ms sprawdza, czy od ostatniej telemetrii albo od startu łączenia minęły 3 s (`TEL_DEAD_MS`); jeśli tak, porzuca gniazdo i łączy się od nowa bez czekania na `onclose` (test z odcięciem zasilania ESP32 w W3). Od v2.72 zamknięcie gniazda przez aplikację od razu zmienia status na `offline`, więc po szybkim ponownym połączeniu synchronizacja (A6) zawsze rusza od nowa. `fw` z `hello` tylko w logu. Centrum sterowania nie przerywa połączenia (iOS zgłasza `inactive`), centrum powiadomień tak (`background`). `FAILSAFE` po przejściu w tło sprawdzony w A7, `LED OFF` — Sprint 2 |
| A4 | Ping i wskaźnik jakości łącza | A | gotowe: w `connection.ts` ping co 0,25 s (do v2.55 co 0,5 s) przez `send()` (bez otwartego gniazda, także w tle, nie idzie), ostatnie RTT (od v2.64 8, wcześniej 3) zerowane przy nowym połączeniu, pingi bez odpowiedzi usuwane po 3 s, `getPingAvg()` — średnia albo `null` („— MS”) bez pomiarów lub po 3 s bez `pong`; `src/connection/linkQuality.ts` z `computeLinkBars` (8 przypadków z planu sprawdzonych skryptem). `pingColor` — Sprint 2 (kafelek pingu na ekranie jazdy). Klawisze `l` i `w` sprawdzone w A5: `w` od razu 1 kreska, `l` stopniowo 4 → 1 w ok. 1,5 s (średnia z 3 pingów, przy pingu co 0,5 s) |
| A5 | `ConnectionProvider` i `useConnection` | A | gotowe: `src/state/ConnectionContext.tsx` — `ConnectionProvider` (w `_layout.tsx`, nad `ProfileProvider`) co 250 ms liczy `{ status, bars }`: `status` z `getStatus()` (pyta zamiast słuchać `onStatusChange`, bo montuje się po czcionkach), `bars` z `computeLinkBars` (RSSI i czas ostatniej ramki w `useRef`, ping z `getPingAvg()`); `setState` tylko przy zmianie, więc Home renderuje się tylko przy zmianie stanu. `useConnection()` zwraca `{ status, bars }`; `send`, `retryNow`, `onTelemetry`, `onStatusChange` i `getPingAvg` ekrany importują wprost z `connection.ts` |
| A6 | Synchronizacja po połączeniu | A | gotowe (test z symulatorem na iPhonie): `src/connection/sync.ts` — `startSync()` (wołana raz w `_layout.tsx` zaraz po `startConnection()`, flaga `started` przeciw Fast Refresh) przy każdym przejściu na `online` woła `syncActiveProfile()` i wysyła `act led` z zapamiętanym `ledOn` (na start 0); `syncActiveProfile()` czyta aktywny profil, wysyła `cfg` ze wszystkimi polami i ustawia `pendingRadio`; przy pierwszej ramce `tel` aplikacja wysyła `act radio`, chyba że stacja już gra, potem `pendingRadio = null` (od v2.72 porównuje też z `sentRadio`, czyli ostatnią stacją wysłaną w tym połączeniu — reguła w sekcji 7). `setLed(on)` zapamiętuje i wysyła stan taśmy — wołają ją ekrany w Sprincie 2. Sprawdzone klawiszami `k` oraz `r` + `k` w symulatorze |
| A7 | Prototyp ekranu jazdy | A | gotowe (test z symulatorem na iPhonie 12 Pro): `src/drive/pedals.ts` (`nextPower`, tabela pedałów z sekcji 4), `src/drive/steering.ts` (`stickToSteer`), `src/app/drive.tsx` — blokada `LANDSCAPE_RIGHT` w `useFocusEffect` (powrót do pionu przy wyjściu), `useKeepAwake`, drążek (promień 100) i pedały REV / FWD w osobnych `GestureDetector` z `usePanGesture` (`Gesture.Pan()` jest w RNGH 3 przestarzałe; od v2.58 `useManualGesture` — „Pułapki iOS” wyżej), jeden pedał naraz, bieżące wartości w `useRef`, przy wyjściu `drv` z `g=0 s=0`, przycisk „‹ WSTECZ” (gest cofania wyłączony). Pętla `drv`: pierwsza wersja z `setInterval` przy ruchu drążka dawała 16–18 ramek/s (każde kolejne tyknięcie jest liczone od faktycznego wykonania poprzedniego, więc spóźnienia się sumowały — potwierdza to kod React Native 0.88, `reschedule` w `RCTTiming.mm`); teraz `setTimeout` ze stałym rozkładem (`next += 50`, ale nie wcześniej niż teraz — po zacięciu bez serii zaległych ramek) daje 19–21 ramek/s i maks. przerwę 70 ms, także przy dwóch palcach. Dwa palce naraz działają, Plan B niepotrzebny. W tle `FAILSAFE` |
| A8 | Testy jednostkowe | A | gotowe: Jest z presetem `jest-expo` (`"jest": { "preset": "jest-expo" }` i skrypt `"test": "jest"` w `package.json`; `jest`, `jest-expo`, `@types/jest` w `devDependencies` — `npx expo install … -- --save-dev` zapisał je w `dependencies`, przeniesione ręcznie). TypeScript 6 nie dołącza sam typów z `@types`, więc w `tsconfig.json` jest `"types": ["jest"]`. Alias `@/` działa bez `moduleNameMapper` (`jest-expo` czyta `paths` z `tsconfig.json`). Pliki obok testowanego kodu: `src/connection/linkQuality.test.ts` (tabela z A4 i progi włącznie), `src/drive/pedals.test.ts` (kierunki, granice ±100, zwalnianie do zera, hamowanie, czasy ze stałych w `config.ts`, od v2.60 4 s / 5 s / 2 s, wcześniej 4 s / 6 s / 3 s, z tolerancją ±1 ramka), `src/drive/steering.test.ts` (strefa martwa, połowa zakresu, krawędzie, obcięcie, symetria) — razem 29 testów. `npm test` przed każdym PR, który zmienia te pliki. Pierwsze `npm test` uruchamia `watchman` — macOS pyta o dostęp do Biurka (projekt leży na Biurku) |
| B1 | Czcionki i test kursywy | B | scalone do `main` (PR #3): ładowanie czcionek, test na iPhonie (kursywa przez `skewX`), `Typography.tsx`; ekran `/dev` pokazuje `Heading`, `Label` i `Mono` |
| B2 | Motyw `theme.ts` | B | scalone do `main` (PR #2): `src/theme.ts`, ekrany i `ScreenStub` używają `colors.*` i `space.*` |
| B3 | Nawigacja i ekrany-zaślepki | B | gotowe: `_layout.tsx` ze `Stack`, `GestureHandlerRootView`, `StatusBar` i blokadą pionu (`PORTRAIT_UP` przy starcie); `menu` jako `transparentModal` + `fade` z przezroczystym tłem, `drive` z `gestureEnabled: false`; płytki stos przez `navigateFromMenu(href)` w `src/navigation.ts` (`dismissAll` + `push`, stos zawsze Home → wybrany ekran). Tymczasowo: `ScreenStub` z nagłówkiem `ScreenHeader` i „‹ WSTECZ” (przez `useCanGoBack()`); Menu z makiety 09 — B7, Home z makiety 08 — B8. Uwaga: w SDK 58 nie ma paczki `@react-navigation/native` — hooki nawigacji (`useCanGoBack`, `useNavigation`) importujemy z `expo-router` |
| B4 | SQLite i repozytorium profili | B | gotowe: `src/db/db.ts` (`getDb()` — jedyne miejsce otwierania bazy, włącza `PRAGMA foreign_keys = ON`; schemat v1 z tabelami `profiles`, `app_state` (jeden wiersz `id = 1`, `active_profile_id` z kluczem obcym do `profiles`), `sessions`, migracja przez `PRAGMA user_version`, profil startowy `DRIVER`, `resetDb()`), `src/db/profiles.ts` (typ `Profile` z kontraktu, `getProfiles`, `getProfile`, `getActiveProfile`, `setActiveProfile`, `createProfile`, `renameProfile`, `updateProfile`, `deleteProfile` — rzuca błąd dla aktywnego, `normalizeName`, `isNameValid`, `MAX_NAME_LENGTH` = 12). Piotrek może używać `getActiveProfile()` w A6 |
| B5 | `ProfileProvider` i `useProfiles` | B | gotowe: `src/state/ProfileContext.tsx` — `ProfileProvider` (w `_layout.tsx`, wewnątrz `GestureHandlerRootView`) przy starcie wczytuje `profiles` i `activeProfile`; `useProfiles()` zwraca je razem z akcjami `activate`, `create`, `rename`, `remove`, `update` oraz `reload()` (dodane w B9 — z zewnątrz tylko po zmianie bazy poza providerem, np. `resetDb()`) — każda zapisuje w bazie, a potem przeładowuje stan; błędy (np. usuwanie aktywnego profilu, powtórzona nazwa) trafiają do ekranu, który wywołał akcję. Po `activate` i po `update` aktywnego profilu woła `syncActiveProfile()` (A6). |
| B6 | Komponenty bazowe | B | gotowe: w `src/components/` — `MenuButton` (bez propsów: sam otwiera menu przez `openMenu(usePathname())`); `ScreenHeader` (kreska, WEBCAR, tytuł, `MenuButton`; górny odstęp `insets.top + space.xl` jak na Home, więc ekran stawia go na samej górze bez `SafeAreaView` od góry — inaczej odstęp się podwoi; `MenuButton` przy górnej krawędzi wiersza (`alignSelf: 'flex-start'`), bo dwulinijkowy tytuł jest wyższy niż 48 — przycisk stoi tam, gdzie na Home i w menu); `InfoTile` (zwykły tekst sam zamienia na `Heading` 26, kolor przez `valueColor`, można też podać własną zawartość, np. `SignalBars` + ONLINE); `SignalBars` (`level` 0–4, `size` `small` na Home / `large` na ekranie jazdy, `color`, `offColor` — domyślnie `disabled`, w 06 czerwonawe `dangerOff` (`#4a3432`), `scale` — domyślnie 1, ekran jazdy podaje swoją skalę, A10); `CutCornerView` (ścięty prawy dolny róg jako wielokąt SVG z `react-native-svg`, z wypełnieniem albo ramką — działa na każdym tle); `Button` (`outline` / `danger` — wygląd wariantów w obiekcie `VARIANTS`, `cutCorner` dla CLOSE z 19, `pressRetentionOffset` dla QUIT i RETRY z 06); `PrimaryButton` (`size` `large` dla DRIVE / `normal`, `disabled` jak w 08A, `icon` `arrows` / `horn` dla TEST HORN); `Dialog` (`Modal` z `transparent` i obiema orientacjami, od v2.72 bez animacji — „Pułapki iOS”; `marker` = kwadracik przy błędach połączenia, `titleSize` 32 albo 34 na ekranie jazdy, przyciski jako `children`; nie zamyka się po dotknięciu tła, od v2.71 lekko wtedy drży — dotyczy wszystkich okienek z `Dialog`). Wszystkie są pokazane na `/dev` w sekcjach „(B6)”; `/dev` ma też przycisk RESET BAZY — pomaga przy błędzie `no such column: active_profile_id` (baza z pierwszej wersji B4 na telefonie) |
| B7 | Ekran Menu (09) | B | gotowe: `src/app/menu.tsx` jak makieta 09 — przyciemniony pasek poprzedniego ekranu i ✕ zamykają menu (`router.back()`), panel 318 z nagłówkiem (kreska, WEBCAR z `marginVertical: -6` — `Heading` 38 bez `lineHeight` ma wiersz ok. 60, a z marginesem 48, więc ✕ stoi dokładnie tam, gdzie `MenuButton` na Home; ✕; górny odstęp z `useSafeAreaInsets()`) i 6 pozycjami z eksportowanej listy `MENU_ITEMS` (używa jej też menu na ekranie jazdy, A13). Menu otwiera `openMenu(from)` z `src/navigation.ts` (`router.push` z parametrem `from`); `MenuButton` sam odczytuje `usePathname()`, więc każdy ekran z tym przyciskiem podaje swoją ścieżkę bez dodatkowego kodu. Pozycja bieżącego ekranu ma tło `accentTint` i żółty pasek i napis; jej dotknięcie tylko zamyka menu, pozostałe idą przez `navigateFromMenu()`. W `ScreenStub` napis MENU zastąpił `MenuButton` (teraz w `ScreenHeader`) |
| B8 | Ekran Home (08, 08A) | B | gotowe: `src/app/index.tsx` jak makiety 08 i 08A — „HELLO <nazwa>” i `MenuButton`, kreska i WEBCAR (`Heading` 88 z ujemnym `marginVertical`, bo wiersz bez `lineHeight` jest dużo wyższy od liter), puste miejsce na rysunek auta (zwykły `View` bez tła — auto będzie bezpośrednio na tle ekranu, bez szarego kafelka i ściętego rogu z makiety 08; `flex: 1` z `maxHeight: 250` — na niższym ekranie samo się zmniejsza, żeby DRIVE się zmieścił), kafelki DRIVER / CONNECTION / STEERING / POWER LIMIT z aktywnego profilu (OFFLINE z czerwonym ✕ z 08A), DRIVE (`PrimaryButton` `large`, nieaktywny bez połączenia, prowadzi na `/drive`). Górny odstęp z `useSafeAreaInsets()`, dolny co najmniej pasek Home. Stan połączenia z `useConnection()` (A5). Wejście na `/dev`: przytrzymanie WEBCAR, tylko gdy `__DEV__` (punkt 3 z B9) |
| B9 | Ekran `/dev` | B | gotowe: `src/app/dev.tsx` — wejście przez przytrzymanie WEBCAR na Home (tylko `__DEV__`, z B8); katalog komponentów B6 we wszystkich stanach (`SignalBars` 0–4 w obu rozmiarach, `PrimaryButton` aktywny i wyłączony, `Dialog` z kwadracikiem i bez); przyciski: Reset bazy (`resetDb()`, potem `reload()` — ekrany odświeżają się bez przeładowania aplikacji), + Dodaj profil (`TEST<n>`), Aktywuj następny (po kolei w kolejności `id`, bo `getProfiles()` stawia aktywny profil na początku), Profile z makiet (KAROL, MAJA, DEMO / EXPO, BENCH z ustawieniami z planu, aktywuje KAROL; ponowne naciśnięcie nie tworzy duplikatów). Profile z makiet są tylko danymi deweloperskimi — powstają wyłącznie po naciśnięciu przycisku |
| B10 | Rysunek auta na Home | A (moduł B) | gotowe: `assets/images/car.png` (+ `@2x`, `@3x`, PNG z przezroczystym tłem, przycięte do samego auta) jako `Image` (`width: '80%'`, `aspectRatio` z pliku, `flexShrink: 1`, `resizeMode="contain"`) w `View` z miejscem na auto na Home, bezpośrednio na tle ekranu. Odstęp pod autem to połowa odstępu nad nim (`marginTop: 36` = 2 × 18 nad kafelkami, wolne miejsce dzielone 2:1 przez dwa puste `View`), a WEBCAR jest bliżej górnego wiersza (`paddingTop` 16 zamiast 34) — obie zmiany względem makiety 08. Opakowanie jest potrzebne, bo `Image` z `require` dostaje szerokość z pliku i nie rozciąga się na szerokość rodzica |

### Stan prac aplikacji — Sprint 2

Zadania i ich opis: plan Sprintu 2 (`context/plan_sprintu_2.md`), tablica GitHub Projects „WebCar — Sprint 2”. Cel: jazda z aplikacji na aucie (koła w powietrzu), pełny ekran jazdy STICK (A10–A14), profile i ekrany ustawień z autozapisem (B11–B17), test W3 przeniesiony ze Sprintu 1. Do Sprintu 3 przeszły W3, W5 (pierwsza jazda) i W6 (demo razem z testem A13 i A14 na iPhonie). Gotowe: B11 (komponenty ustawień: `Toggle`, `ListRow`, `ColorPicker`, `FormDialog`, `SegmentedSlider` — dotyk suwaka przez `usePanGesture` i `useTapGesture`, „Pułapki iOS”), B12 (ekran Driver profiles), B13 (okna profili 11, 11A i 11B w `src/app/profiles.tsx`: `FormDialog` z `NameField` do tworzenia i zmiany nazwy, `Dialog` do usuwania; CREATE / SAVE nieaktywne, gdy `isNameValid` zwraca `false`), B14 (ekran Drive settings w `src/app/drive-settings.tsx`: autozapis każdej zmiany przez `update`, GYRO i CAMERA tylko zapisują ustawienie do Sprintu 3), B15 (ekran Light & sound w `src/app/light-sound.tsx`: autozapis przez `update`, podgląd podświetlenia przez `setLed` w `useFocusEffect` — gaśnie też przy otwartym menu, TEST HORN → `act horn` albo okienko NO CONNECTION, od v2.72 także gdy auto milczy; `SegmentedSlider` z propem `showScale`), B16 (ekran Radio w `src/app/radio.tsx`: wybór stacji zapisuje `radio` przez `update`, NOW PLAYING i korektor z `r` w telemetrii, bez połączenia „—”; zaznaczone OFF w `ListRow` na żółto), B17 (testy reguł nazwy profilu w `src/db/profiles.test.ts`: `normalizeName`, `isNameValid` przy tworzeniu i edycji, `MAX_NAME_LENGTH`), A10 (wygląd ekranu jazdy STICK z makiet 01 i 01A: `src/app/drive.tsx` z elementami z `src/components/drive/`, wymiary z makiety pomnożone przez jedną skalę — mniejszą z proporcji szerokości bez wycięcia ekranu do 812 i wysokości do 440; strefa martwa drążka to ułamek jego promienia, więc skaluje się razem z nim (sekcja 12); `pingColor(bars)` w `src/connection/linkQuality.ts`; pedał świeci i lekko się pochyla tylko pod palcem (stan `activePedal`), kropki pedałów to kółka SVG w siatce co 14 pt, pedały i drążek na `useManualGesture` („Pułapki iOS”); HORN i LED bez akcji do A12, a ☰ do A13 wracał do ekranu głównego). Gotowe też A11 (CRUISE i E-STOP; test na telefonie razem z A10 15 XII, poprawki w planie Sprintu 2, 2.12): zasady mocy i tempomatu w czystych funkcjach `driveStep` i `toggleCruise` (`src/drive/driveStep.ts`, z testami), które `drive.tsx` woła co ramkę `drv`; stan E-STOP i `as` z telemetrii (`onTelemetry`; od v2.72 `as` = 1 puszcza trzymany FWD); przyciski `CruiseButton` i `EStopButton` z propem `engaged`, `PowerGauge` z podpisem CRUISE przy włączonym tempomacie; E-STOP włączany i zwalniany przytrzymaniem ok. 1 s (od v2.60 `useManualGesture` z licznikiem `ESTOP_HOLD_MS` i czerwonym wypełnieniem przycisku (`level` od 0 do 1), potem `sendEstop`; wcześniej `onActivate` gestu przytrzymania). Gotowe też A12 (test na telefonie 20 XII): HORN wysyła `act horn` (jedno odtworzenie dźwięku na dotknięcie) i świeci tylko pod palcem, LED przełącza podświetlenie przez `setLed()` i świeci, dopóki jest włączony — oba na `useManualGesture` jak CRUISE, `RoundButton` z propem `lit` (obwódka i napis `accent`, tło `accentDeep`); po wejściu na ekran `setLed(0)`, przy wyjściu ramka `drv` z zerami, potem `setLed(0)`; E-STOP po wejściu ze stanu `es`, bez wysyłania (sekcja 3). W kodzie, czekają na test na iPhonie: A13 (menu w trakcie jazdy: `src/components/drive/DriveMenu.tsx` to zwykły element wewnątrz `drive.tsx`, a nie ekran `/menu`, bo ekran jazdy po zejściu z pierwszego planu włącza pion; pozycje z `MENU_ITEMS`, wybór przez `navigateFromMenu()`, przyciski `TouchButton` na `useManualGesture`) i A14 (CONNECTION LOST: `Dialog` widoczny 3 s po tym, jak `onStatusChange` zgłosi `offline` (`LOST_DIALOG_DELAY_MS`, tylko na pierwszym planie); `LinkTile` z czerwonym tłem przy 0 kresek, od razu). Oba używają `releaseControls()` (puszcza pedał, prostuje koła, wyłącza tempomat, przerywa przytrzymanie E-STOP), które od v2.72 działa też, gdy aplikacja schodzi z pierwszego planu (`AppState`), a `controlsLocked()` ignoruje drążek i pedały przy otwartym menu i bez łącza. Logika sprawdzona z symulatorem bez telefonu: prawdziwy `drive.tsx` uruchomiony w Node, dotyk ze skryptu.

### Stan prac aplikacji — Sprint 3

Zadania i ich opis: plan Sprintu 3 (`context/plan_sprintu_3.md`), tablica GitHub Projects „WebCar — Sprint 3”. Cel: wszystkie ekrany i funkcje z tego dokumentu, a po sprincie tylko poprawki. Do zrobienia: sesje jazdy i statystyki (A16, A18), kamera (A19), GYRO (A20), ekran Telemetry (B20), testy automatyczne łączności i bazy (A17, B19), dwie poprawki z przeglądu kodu (A15: moc 0 po zablokowaniu telefonu, B18: podwójne menu), dopracowanie i zrzuty do pracy (B21), testy na iPhonie i na aucie (W3, W5–W7), demo i nagranie (W8). Na razie żadne zadanie nie jest gotowe.

## 9. Protokół

**Protokół v1.1 — 14 XII 2026**, potwierdzony przez Wojtasa i Wojtka. Zmiany względem v1.0 (zamrożony 11 XI 2026, uzgodniony z Wojtasem i Wojtkiem, zadanie W2): failsafe po ok. 1 s zamiast 300 ms i włączanie przez niego E-STOP-u, gdy pojazd dostawał moc; zamykanie połączenia po ok. 1 s ciszy zamiast 2 s; ping co ok. 0,25 s zamiast 0,5 s. Format wiadomości bez zmian.

Doprecyzowane 1 I 2027, potwierdzone razem z v1.1 (format wiadomości dalej bez zmian): failsafe zeruje też `c`; warunki auto-stopu i zachowanie przy błędzie przedniego czujnika (sekcja 4); `es` = 1 w czasie uzbrajania regulatora (sekcja 6); `act radio` z utworem, który już gra, nic nie zmienia; nowe połączenie zaczyna ze zgaszoną taśmą (sekcja 6).

Format: JSON, krótkie klucze, liczby całkowite.

Adresy: główny ESP32 — WebSocket `ws://172.20.10.13/ws` (port 80), Xiao `172.20.10.14` (strumień `http://172.20.10.14:81/stream`).

Konwencje: moc dodatnia = do przodu, ujemna = do tyłu; skręt `-100` = pełny w lewo, `0` = prosto, `100` = pełny w prawo, wartości pośrednie = skręt częściowy; odległości w cm; procenty 0–100. Konwencje i jednostki są zapisane tylko tutaj, a nie w ramkach. Każda zmiana protokołu = zmiana tej sekcji i podbicie wersji firmware (`fw` w `hello`).

### Aplikacja → pojazd

| Wiadomość | Znaczenie |
|---|---|
| `{"t":"drv","g":34,"s":-60,"c":0}` | sterowanie, ok. 20 Hz, także przy włączonym tempomacie. `g` moc −100…100 (liczona w aplikacji wg tabeli pedałów), `s` skręt −100…100 (firmware liniowo: 1250…1750 µs, `1500 + s × 2,5`); obie to liczby całkowite, a wartości spoza zakresu firmware obcina do ±100. `c` = 1 gdy tempomat włączony (włącza auto-stop z przodu). Limit mocy nakłada firmware. Brak ramki przez ok. 1 s włącza failsafe, a gdy ostatnie `g` ≠ 0 — także E-STOP (sekcja 6) |
| `{"t":"act","a":"horn"}` | klakson — odtwarza dźwięk z `cfg.horn` (wybrany w profilu). Używają go przycisk HORN na ekranie jazdy i TEST HORN na ekranie Light & sound; przy autozapisie zaznaczony dźwięk jest już w `cfg.horn`, więc osobny numer pliku nie jest potrzebny |
| `{"t":"act","a":"led","on":1}` | podświetlenie wł. (`1`) / wył. (`0`) — przycisk LED, podgląd na ekranie Light & sound, koniec sesji, synchronizacja |
| `{"t":"act","a":"estop","on":1}` | włącza E-STOP (zatrzask w firmware); `"on":0` zwalnia. Dopóki jest włączony, firmware ignoruje moc z `drv`. Firmware włącza go także sam, przy failsafe w trakcie jazdy (sekcja 6) |
| `{"t":"act","a":"radio","n":2}` | odtwarzaj utwór nr 2; `"n":0` zatrzymuje. Numer, który już gra, nic nie zmienia (utwór nie zaczyna się od nowa) |
| `{"t":"cfg","limit":45,"stop":20,"blk":1,"led":"#639922","bri":60,"vol":22,"horn":3}` | ustawienia aktywnego profilu, zapisywane w NVS; można wysłać tylko część pól — firmware zmienia tylko przysłane pola (po połączeniu aplikacja i tak wysyła wszystkie, sekcja 7). `limit` %, `stop` cm (próg auto-stopu), `blk` = 1 gdy kierunkowskazy automatyczne włączone, `led` kolor jako tekst `"#RRGGBB"`, jeden z 7: `#639922`, `#2FC6DE`, `#F0B429`, `#FF4438`, `#C0308A`, `#7A3CE8`, `#F2F3F4`, `bri` %, `vol` 0–30, `horn` 1–6 |
| `{"t":"ping","id":17}` | pomiar opóźnienia, co ok. 0,25 s na każdym ekranie, gdy jest połączenie (na ekranach postoju to jedyna wiadomość od aplikacji, a przy limicie 1 s jeden spóźniony ping nie zerwie połączenia); firmware traktuje go też jako znak, że aplikacja jest połączona (zamykanie połączenia po 1 s ciszy, sekcja 6) |

Tryb skrętu (STICK/GYRO) i model pedałów działają wyłącznie w aplikacji — pojazd dostaje tylko wynik w ramce `drv`.

Drugi klient WebSocket (np. po wznowieniu połączenia): nowe połączenie zastępuje stare i zaczyna ze zgaszoną taśmą; zamknięcie starego już jej nie gasi (sekcja 6).

### Pojazd → aplikacja

| Wiadomość | Znaczenie |
|---|---|
| `{"t":"hello","fw":"1.1"}` | zaraz po połączeniu: wersja firmware (aplikacja może ją pokazać w logach / przy diagnostyce) |
| `{"t":"tel","d1":84,"d2":-1,"rssi":-54,"temp":47,"es":0,"as":0,"r":2}` | telemetria, 10 Hz. `d1` przód (czujnik #1), `d2` tył (czujnik #2): liczba = cm, `-1` = nic w zasięgu, `null` = błąd czujnika (firmware wysyła `null`). `rssi` dBm, `temp` °C chipu, `es` = 1 gdy E-STOP aktywny (włączony przez aplikację albo przez firmware przy failsafe w trakcie jazdy) i w czasie uzbrajania regulatora po włączeniu zasilania (sekcja 6), `as` = 1 od zatrzymania przez auto-stop do otrzymania `drv` z `g` = 0 (czyli dopóki działa blokada gazu do przodu, sekcja 4), `r` = numer odtwarzanego utworu radia (1–5), `0` = radio nie gra. `r` dotyczy tylko radia (folder `/02/`) — klakson go nie zmienia |
| `{"t":"pong","id":17}` | odpowiedź na ping |

## 10. Funkcje wymagane zakresem pracy

| Wymaganie | Realizacja |
|---|---|
| zdalne sterowanie pojazdem z aplikacji mobilnej | ekran jazdy (01–07) |
| podgląd wideo z pojazdu | ekran jazdy (01–07) |
| wizualizacja telemetrii z czujników | podsumowanie sesji (15–17): najmniejsza odległość przód/tył, statystyki mocy, łącza i temperatury |
| profil kierowcy z personalizacją (kolor podświetlenia, dźwięk klaksonu, parametry jazdy) | profile, ustawienia jazdy, światło i dźwięk (10, 11, 13, 14) |
| historia sesji i zdarzeń zapisywana w bazie danych | historia sesji (15–17); osobnej listy zdarzeń ekrany nie mają |
| sygnalizacja dźwiękowa i świetlna sterowana z aplikacji | klakson, radio, podświetlenie (przycisk LED, kolor i jasność z profilu); automatycznie: kierunkowskazy przy skręcie, pikanie i światła tylne przy cofaniu |

## 11. Ekrany

Język interfejsu: angielski. Numery odpowiadają makietom (numer 12 nie występuje). Jeśli makieta różni się od tego opisu, obowiązuje opis.

### Makiety

Makiety to plik PDF `context/WebCar_makiety.pdf` (plik z 31 XII 2026; od 20 XII makiety są w PDF zamiast w HTML). Jedna strona to jeden stan ekranu, w kolejności numerów. Numerów nie ma na stronach, więc stronę znajdujemy z tabeli:

| Strony | Ekrany |
|---|---|
| 1–9 | 01, 01A, 02, 03, 04, 05, 05A, 06, 07 |
| 10–12 | 08, 08A, 09 |
| 13–17 | 10, 10A, 11, 11A, 11B |
| 18–19 | 13, 14 |
| 20–22 | 15, 16, 17 |
| 23–24 | 18, 18A |
| 25 | 19 |

Makiety pokazują tylko wygląd; zachowanie aplikacji opisuje ten dokument. Z PDF nie odczytamy dokładnych wartości tak jak wcześniej z kodu HTML: kolory są w `src/theme.ts`, a wymiary wspólnych elementów w gotowych komponentach (`src/components/`). Nowe elementy odmierzamy z PDF proporcjonalnie do tych, które już są w kodzie.

- **Wymiary trzeba przeskalować, a nie kopiować w punktach.** Ekran poziomy w makiecie ma 812×440, a iPhone 12–14 w poziomie ma 844×390 punktów (iPhone 15 ok. 852×393) — makieta jest o ok. 50 punktów wyższa niż prawdziwy ekran, więc po skopiowaniu wymiarów drążek i pedały wyszłyby poza ekran. Ekran pionowy w makiecie ma 372×844, iPhone 12–14 ma 390×844. Układ dopasowujemy do rzeczywistego rozmiaru ekranu, zachowując rozmieszczenie i proporcje elementów.
- **Obszar bezpieczny (safe area).** Makiety nie uwzględniają wycięcia ekranu (notch / Dynamic Island) ani paska stanu. W poziomie wycięcie zasłania kilkadziesiąt punktów z boku, w pionie górne elementy (np. „HELLO KAROL”) trafiłyby pod pasek stanu. Aplikacja używa `react-native-safe-area-context` (`SafeAreaView` / `useSafeAreaInsets`).
- **Czcionki:** Saira Condensed (700, kursywa) — nagłówki, wartości i przyciski; JetBrains Mono (500/700, wielkie litery) — etykiety i dane. Obie z Google Fonts (licencja OFL), dołączone do aplikacji. Saira Condensed nie ma wersji kursywnej — przeglądarka tylko pochyla zwykłą. Sprawdzone na iPhonie: iOS w React Native jej nie pochyla (`fontStyle: 'italic'` nic nie zmienia), więc nagłówki pochyla `transform: [{ skewX: '-10deg' }]` w komponencie `Heading` (`src/components/Typography.tsx`). **`Heading` bez `lineHeight`:** makiety mają `font: … 34px/1`, ale przy `lineHeight` równym rozmiarowi czcionki iOS ucina górę i dół liter Saira Condensed (sprawdzone na iPhonie w B6) — odstępy ustawiamy marginesami. Wiersz `Heading` bez `lineHeight` ma 1,574 × rozmiar czcionki (metryki Saira Condensed), więc wiersz z makiety `line-height: h` daje `marginVertical: (h − 1,574) / 2 × rozmiar` (funkcja `lineBox` w `PowerGauge`, A10).
- **Zaślepki:** pasiasty prostokąt „camera frame” to miejsce na strumień MJPEG z kamery (sekcja 8), a rysunek auta na ekranie głównym jest zastąpiony właściwym obrazkiem — bez tła i ramki, bezpośrednio na tle ekranu (odstępstwo od makiety 08). Grafika: `assets/images/car.png` (+ `@2x`, `@3x`), PNG z przezroczystym tłem (zadanie B10).
- **Inne odstępstwa od makiet:** ✕ zamykający menu (09) i okna 11 i 11A to dwie skrzyżowane kreski 26×3 (±45°), tej samej wielkości i grubości co hamburger w `MenuButton` — znak ✕ z czcionki był za mały. Żarówka na przycisku LED stoi zawsze w tym samym miejscu; makieta przy wyłączonym LED przesuwa ją o 2 w górę, przez co ikona skakała przy przełączaniu.

### Jazda — orientacja pozioma

Wspólne elementy: przycisk menu, imię kierowcy i czas sesji, wskaźnik jakości łącza (kafelek pod imieniem i czasem: cztery kreski i ping w ms, sekcja 3), obraz z kamery, CRUISE (nieaktywny przy mocy 0 i ujemnej), E-STOP, HORN i LED (podświetlenie) — okrągłe przyciski z ikonami głośnika i żarówki (żarówka z promieniami, gdy podświetlenie jest włączone), wskaźnik POWER (%), pedały REV i FWD.

**Wskaźnik POWER** to półkole z 31 kresek: żółte do aktualnej mocy (bez znaku), reszta szara. Limitu mocy na nim nie ma. Pedał świeci (żółta ramka, napis i kropki) i lekko się pochyla tylko wtedy, gdy kierowca go trzyma, a pedał działa — nie przy E-STOP i nie drugi pedał, gdy pierwszy jest już wciśnięty. Po puszczeniu gaśnie od razu, choć moc dalej spada stopniowo.

- **01 Stick drive** — skręt okrągłym drążkiem, proporcjonalny do wychylenia gałki w poziomie; na makiecie gałka wychylona w lewo.
- **01A Stick drive — idle** — postój, moc 0 %, CRUISE wyszarzony (niedostępny przy mocy 0).
- **02 Cruise engaged** — przycisk CRUISE podświetlony (wypełniony), wskaźnik podpisany CRUISE.
- **03 E-STOP engaged** — E-STOP podświetlony na czerwono (bez dodatkowego napisu; włącza się i zwalnia przytrzymaniem przez ok. 1 s); wskaźnik 0 %, pedały i CRUISE nieaktywne, drążek, HORN i LED działają normalnie.
- **04 Gyro drive** — bez drążka; pedał REV po lewej, FWD po prawej; przyciski HORN i LED. Na makiecie dodatkowo słabe łącze: 1 czerwona kreska, ping 140 MS na czerwono, czerwony pasek kafelka (sekcja 3).
- **05 Camera off** — kamera wyłączona w Drive settings; w miejscu obrazu „CAMERA OFF", sterowanie działa normalnie.
- **05A Camera connection lost** — kamera włączona, ale strumień nie działa (sekcja 3); w miejscu obrazu „CAMERA CONNECTION LOST", aplikacja co ok. 3 s próbuje otworzyć strumień ponownie, sterowanie działa normalnie.
- **06 Connection lost — popup** — okienko „CONNECTION LOST" z RETRY / QUIT na przyciemnionym ekranie jazdy, który zastygł (moc 0 %, tempomat wyłączony — sekcja 3). Pojawia się 3 s po utracie łącza, czyli ok. 4 s po tym, jak auto zamilkło. Wskaźnik łącza pokazuje „— MS”, wszystkie kreski zgaszone, kafelek czerwony — już od utraty łącza. RETRY — ponowna próba połączenia, QUIT — koniec sesji i powrót do ekranu głównego. Dotknięcie tła tylko lekko potrząsa okienkiem. Po odzyskaniu połączenia stan ekranu jazdy wraca do domyślnego (moc 0; LED jak przed utratą łącza, E-STOP według telemetrii `es` — sekcja 3), a sesja trwa dalej. Okienko może też przykryć otwarte menu (07).
- **07 Menu while driving** — menu nałożone na ekran jazdy, przycisk BACK TO DRIVING; zamykają je też ✕ i dotknięcie przyciemnionego tła. Otwarcie menu zeruje moc (w tle 0 %), prostuje koła i wyłącza tempomat (CRUISE wyszarzony); E-STOP i LED zostają w stanie sprzed otwarcia menu (na makiecie: E-STOP wyłączony, LED włączony).

### Postój — orientacja pionowa

- **08 Home** — kafelki: DRIVER (aktywny profil), CONNECTION (ONLINE ze wskaźnikiem jakości łącza), STEERING (tryb skrętu), POWER LIMIT; przycisk DRIVE.
- **08A Home — car offline** — kafelek CONNECTION: OFFLINE, przycisk DRIVE nieaktywny.
- **09 Menu** — Home, Drive settings, Driver profiles, Radio, Light & sound, Telemetry.
- **10 Driver profiles** — karty profili: kwadracik z kolorem przed nazwą; karta aktywnego profilu ma dodatkowo LIMIT, HORN i znacznik ACTIVE. Ikony edycji (ołówek) i usuwania (kosz); aktywny profil nie ma kosza. Na dole „+ NEW PROFILE".
- **10A Profile selected** — zaznaczona karta (np. MAJA) wyróżniona, na dole „USE THIS PROFILE".
- **11 New profile** — okno z polem nazwy (na makiecie pustym) i przyciskiem CREATE (nieaktywny przy niepoprawnej nazwie, także przy duplikacie; reguły w sekcji 7).
- **11A Edit profile** — jak New profile, z wypełnioną nazwą i przyciskiem SAVE (nieaktywny przy niepoprawnej nazwie, także gdy nazwa powtarzałaby nazwę innego profilu; pozostawienie własnej nazwy jest dozwolone; reguły w sekcji 7).
- **11B Delete profile — confirm** — „DELETE MAJA'S PROFILE?" CANCEL / DELETE (DELETE na czerwono).
- **13 Drive settings** — STEERING MODE (STICK / GYRO), POWER LIMIT (0–100 %), AUTO-STOP (0–100 cm, działa tylko przy tempomacie), BLINKERS OFF / ON (kierunkowskazy automatyczne), CAMERA OFF / ON. Bez SAVE — zmiany zapisują się od razu (sekcja 7).
- **14 Light & sound** — UNDERGLOW: 7 kolorów i jasność; HORN: lista 6 dźwięków (01 BEEP … 06 SIREN); VOLUME (0–30); TEST HORN — duży przycisk na dole ekranu, odtwarza zaznaczony dźwięk na pojeździe. Po wejściu na ekran podświetlenie na pojeździe włącza się jako podgląd, po wyjściu gaśnie (sekcja 4). Bez SAVE — zmiany zapisują się od razu (sekcja 7).
- **15 Telemetry — session summary** — przełączanie sesji strzałkami (data, kierowca, czas); CLOSEST FRONT, CLOSEST REAR; AVG. POWER (%), AVG. PING, AVG. JITTER, AVG. RSSI, AVG. ESP TEMP — każda ze średnią, min i max; CLEAR HISTORY.
- **16 Clear history — confirm** — „CLEAR HISTORY?" CANCEL / CLEAR (CLEAR na czerwono).
- **17 Telemetry — no sessions** — stan pusty z przyciskiem START DRIVING, który przenosi na ekran główny (Home); jazdę zaczyna się stamtąd przyciskiem DRIVE.
- **18 Radio** — NOW PLAYING (z telemetrii), VOLUME (ta sama wartość co na ekranie 14), lista: „OFF” (radio wyłączone) i 5 stacji; dotknięcie = zaznaczenie i zapis w profilu, a przy połączeniu także odtwarzanie na pojeździe (bez połączenia bez komunikatu); ikonka korektora przy stacji, która faktycznie gra. Bez SAVE — stacja i głośność zapisują się od razu (sekcja 7).
- **18A Radio — stopped** — zaznaczone „OFF”, NOW PLAYING „—”.
- **19 No connection — error popup** — okienko „NO CONNECTION" z przyciskiem CLOSE, pokazywane po dotknięciu TEST HORN bez połączenia (sekcja 3); na makiecie na ekranie Light & sound.

## 12. Stałe do dobrania i rzeczy do sprawdzenia

### Stałe do dobrania w testach

Wszystkie poniższe to stałe w kodzie — nie ma ich w ustawieniach aplikacji. Wartości wstępne [SZACUNEK]. (Ustawieniami w aplikacji są tylko pola profilu z sekcji 7.)

| Stała | Gdzie | Wartość wstępna |
|---|---|---|
| rozpędzanie 0 → 100 % (pedał w kierunku jazdy) | aplikacja | ok. 4 s |
| zwalnianie 100 → 0 % (żaden pedał) | aplikacja | ok. 5 s |
| hamowanie 100 → 0 % (pedał przeciwny) | aplikacja | ok. 2 s |
| strefa martwa GYRO (przechył dający `s` = 0) | aplikacja | ok. 3° |
| przechył GYRO dający pełny skręt (`s` = ±100) | aplikacja | ok. 30° |
| wygładzanie GYRO: `s = s_poprz + k × (s_cel − s_poprz)` co ramkę | aplikacja | k ok. 0,3 |
| strefa martwa drążka STICK | aplikacja | ok. 15 % promienia drążka (skaluje się razem z drążkiem) |
| kierunkowskaz: włączenie / wyłączenie przy \|`s`\| | firmware | ≥ ok. 30 / < ok. 20 |
| czas przytrzymania E-STOP (włączenie i zwolnienie) | aplikacja | ok. 1 s |
| timeout failsafe (brak ramki `drv`) | firmware | ok. 1 s |
| impuls hamujący przy auto-stopie | firmware | ok. 30 % pełnej mocy (nie limitu z profilu) przez 0,3 s |
| pikanie przy cofaniu: początek / ciągły dźwięk | firmware | od ok. 30 cm / poniżej ok. 10 cm |
| okres pikania przy 10 cm / przy 30 cm (pomiędzy liniowo, wypełnienie 50 %) | firmware | 150 ms / 600 ms |
| maksymalna jasność taśmy WS2813 (= 100 % w aplikacji) | firmware | 120 z 255, czyli ok. 47 % pełnej mocy |
| półokres migania kierunkowskazu | firmware | 400 ms |
| `HARD_CAP_PCT` — ograniczenie mocy niezależne od profilu | firmware | do ustalenia |
| uzbrajanie regulatora po włączeniu zasilania | firmware | 4 s (w tym czasie `es` = 1) |
| okres pomiaru czujników odległości | firmware | 50 ms |
| wiek odczytu, od którego czujnik zgłasza błąd (`null`) | firmware | 500 ms |
| odległość, powyżej której czujnik zgłasza „nic w zasięgu” (`-1`) | firmware | 200 cm |
| opóźnienie zapisu do NVS po ostatniej zmianie | firmware | 2 s |
| kamera: rozdzielczość / jakość JPEG / liczba buforów | firmware Xiao | VGA 640×480 / 12 / 2 |
| brak telemetrii do utraty łącza (OFFLINE, moc 0, tempomat wyłączony) | aplikacja | ok. 1 s |
| opóźnienie okienka CONNECTION LOST po utracie łącza | aplikacja | ok. 3 s (razem ok. 4 s od ostatniej ramki) |
| brak wiadomości od aplikacji do zamknięcia połączenia (i zgaszenia podświetlenia) | firmware | ok. 1 s |
| odstęp między pingami (każdy ekran) | aplikacja | ok. 0,25 s |
| ping: liczba pomiarów w średniej / odświeżanie liczby na ekranie jazdy | aplikacja | 8 (ok. 2 s) / co 1 s |
| ponowna próba połączenia z autem po zerwaniu | aplikacja | co ok. 1 s |
| brak telemetrii (albo odpowiedzi na próbę połączenia) do porzucenia połączenia i połączenia od nowa | aplikacja | ok. 3 s |
| ponowna próba otwarcia strumienia, gdy nie działa | aplikacja | co ok. 3 s |
| wskaźnik jakości łącza: progi dla 4 / 3 / 2 kresek (poniżej — 1 kreska) | aplikacja | RSSI ≥ −55 / −65 / −75 dBm i ping (średnia z 8) ≤ 30 / 50 / 100 ms; 1 kreska także przy > 0,5 s bez telemetrii |

Trzy progi utraty łącza — timeout failsafe, utrata łącza w aplikacji i zamknięcie połączenia — mają tę samą wartość i zmieniamy je razem. Przez ten czas jadące auto jedzie dalej z ostatnią mocą, bez kontroli; jeśli w testach ta droga okaże się za długa (niżej, pkt 9), skrócić wszystkie trzy, a razem z nimi odstęp między pingami (na ekranach postoju ping to jedyny znak, że aplikacja jest połączona). Próg porzucenia połączenia przez aplikację i opóźnienie okienka CONNECTION LOST (oba ok. 3 s) są osobne: decydują tylko o tym, kiedy aplikacja łączy się od nowa i kiedy pokazuje okienko, a nie o tym, kiedy auto staje.

### Do sprawdzenia na sprzęcie

1. Łączność aplikacji na iPhonie z płytkami podłączonymi do jego hotspotu i zakres adresów `172.20.10.x` (sekcja 3) — najlepiej jako pierwszy test.
2. Próg AUTO-STOP: czy przy różnych mocach tempomatu auto zatrzymuje się przed przeszkodą.
3. Dane WS2813 z 3,3 V bez konwertera poziomów (decyzja schematu: tylko R2 330 Ω) — **sprawdzone, działa** (podrozdział 3.6 i tabela 8.2 pracy). WS2813 przy 5 V formalnie oczekuje ok. 3,5 V na wejściu — jeśli pojawi się migotanie lub złe kolory: skrócić przewód danych, a w kolejnej rewizji płytki rozważyć 74AHCT125.
4. Prąd na pin dla diod sterowanych wprost z GPIO — nie więcej niż ok. 10 mA.
5. Buzzer ST1143 wyzwalany stanem wysokim z 3,3 V (GPIO7, bez tranzystora na płytce) — **sprawdzone, działa** (podrozdziały 3.6 i 8.2.2 pracy).
6. Kolejność żył przewodu Grove taśmy względem J_LED (pin 1 GND, 2 +5V, 3 n.c., 4 DIN).
7. Pobór z szyny 5 V pod obciążeniem (taśma + ESP32 z WiFi + DFPlayer + Xiao) względem LM2596 (realnie ok. 2 A bez radiatora).
8. Czy WebView zgłasza błąd (`onError` / `onHttpError`), gdy kamera zniknie w trakcie strumienia (np. restart Xiao albo wyjście poza zasięg). Jeśli nie — zamiast tego aplikacja co ok. 3 s odpytuje lekki adres serwera kamery (`http://172.20.10.14/status`, sekcja 5) i przy braku odpowiedzi pokazuje CAMERA CONNECTION LOST (makieta 05A).
9. Droga, jaką jadące auto przejeżdża w czasie failsafe (ok. 1 s bez ramki `drv`) przy limicie mocy 30 % i 100 % — jeśli za długa, skrócić trzy progi utraty łącza i odstęp między pingami (wyżej).
10. Moc, od której silnik rusza do tyłu. W testach podzespołów początkowy limit był na to za niski (podrozdział 8.2.3 pracy). Zmierzyć tę wartość i sprawdzić, czy przy domyślnym limicie 30 % auto cofa, a impuls hamujący 30 % działa.
11. Ponowne łączenie po nagłym odcięciu zasilania ESP32 (sekcja 3): czy po powrocie zasilania aplikacja sama wraca do ONLINE i czy 3 s wystarczają na nawiązanie połączenia przez hotspot. Jeśli przy włączonym aucie w logach powtarza się `[conn] dead`, zwiększyć `TEL_DEAD_MS`. Po restarcie zatrzask E-STOP jest wyłączony (sekcja 6), więc sprawdzić też, że pedał trzymany przez całą przerwę nie rusza autem.
12. Zworka regulatora i hamowanie w neutrum (sekcja 4). Po jeździe do przodu zahamować do 0, puścić pedał i nacisnąć REV: koła mają od razu ruszyć do tyłu. Jeśli ruszają dopiero przy drugim naciśnięciu, zworka jest dalej w fabrycznym Fwd/Br/Rev. Sprawdzić też, czy przy mocy 0 koła stają od razu — jeśli tak, wypróbować auto-stop bez impulsu wstecz.

## 13. Kosztorys — stan i braki

Aktualny: tabela 3.11 pracy, suma **1188 zł** (płytka ESP32 99, TT-02D Drift 589, ESC 169, serwo 31, adaptery 28, akumulator 155, ładowarka 45, płytka główna 72). Elementy spoza tabeli według pracy nie wymagały zakupu.

Wcześniejszy: `WebCar_Kosztorys-5.pdf`, suma 1336 zł (płytka ESP32 99, DFPlayer 25, TT-02D Drift 589, ESC 169, serwo 31, LM2596 9, 2× VL53L0X 134, buzzer 5, taśma WS2813 35, głośnik 12, adaptery 28, akumulator 155, ładowarka 45).

Pozycje bez ceny we wcześniejszym kosztorysie: 7 złącza akumulatora, 8 bezpiecznik 15 A, 12 diody LED, 14 karta microSD, 15 kamera Xiao ESP32-S3 Sense, 16 płytka główna, 17 rezystory, 21 przewody, 22 wyłącznik główny, 23 bezpiecznik 3 A, 24 kondensatory, 25 złącza płytki, 26 radiator.

## 14. Montaż, okablowanie i bezpieczeństwo

Przeniesione z planu pracy — nadal aktualne.

### Przed pierwszym zasilaniem

- **LM2596 ustawić na 5,0 V miernikiem, bez podłączonej elektroniki.** Przetwornica przychodzi z przypadkowym napięciem — np. 15 V na szynie 5 V od razu uszkodzi ESP32 i peryferia.
- Sprawdzić adaptery i złącza akumulatora oraz polaryzację.
- **Kalibracja ESC:** przy pierwszym uruchomieniu zakres gazu wg instrukcji Hobbywing; przy montażu przestawić zworkę na Fwd/Rev (sekcja 4).
- **Pierwsze próby jazdy z kołami w powietrzu.**

### Pułapki

- **Wspólna masa.** Akumulator, ESC, LM2596, oba ESP32, serwo, czujniki, LED, DFPlayer — wszystkie GND w jednym punkcie. Brak wspólnej masy to najczęstsza przyczyna losowych objawów: niedziałający PWM, resety, migotanie LED, gubienie I²C.
- **BEC 6 V i LM2596 5 V — nie łączyć wyjść** (sekcja 2), tylko masy.
- **Bilans prądowy 5 V.** WS2813 do ~1,8 A + ESP32 z WiFi 0,3–0,5 A + DFPlayer (szpilki 0,5–1 A) + Xiao ~0,3 A może przekroczyć realne ~2 A LM2596 bez radiatora [SZACUNEK]. Dlatego firmware ogranicza jasność taśmy; w razie problemów: radiator, mocniejsza przetwornica (5 A) albo osobne zasilanie taśmy.
- **Adresacja dwóch VL53L0X.** Oba mają domyślnie 0x29. Przy starcie: oba XSHUT = LOW → zwolnić #1 i nadać 0x30 → zwolnić #2 i nadać 0x31. Wejście XSHUT na płytce Pololu nie ma konwersji poziomów i nie toleruje 5 V — bezpieczniej „zwalniać" je, przełączając pin na wejście (płytka sama podciąga XSHUT), zamiast wystawiać stan wysoki.
- **Rezystor 1 kΩ na RX DFPlayera jest obowiązkowy** (R1 na płytce) — bez niego szumy i niestabilny UART. Przewody audio z dala od przewodów silnika.
- **Zakłócenia od silnika (EMI).** Szczotkowy RS-540 mocno zakłóca. Przewody sygnałowe (I²C, UART, dane LED) krótkie i z dala od przewodów silnika; kondensatory 0,1 µF na silniku; skręcanie par przewodów.
- **Bezpiecznik 15 A a prąd rozruchowy.** RS-540 przy starcie lub zablokowanych kołach pobiera chwilowo więcej niż 15 A. Jeśli bezpiecznik przepala się przy normalnej jeździe — dobrać wyższą wartość, ale nigdy powyżej obciążalności przewodów.
- **Piny ESP32-S3** — tylko piny ze schematu; nie podłączać niczego do GPIO0/3/45/46, 19/20, 26–37 (sekcja 2).
- **Dwa nadajniki WiFi blisko siebie** mogą się zakłócać — stąd oba ESP32 jako klienci jednego hotspotu (sekcja 3).

### Akumulator LiPo

- Ładować wyłącznie ładowarką z balanserem 2S, nie zostawiać bez nadzoru.
- Nie rozładowywać poniżej ok. 3,3 V na ogniwo (pomaga LVC regulatora), nie zwierać.
- Spuchnięty lub uszkodzony pakiet wycofać z użycia.

### Przewody

| Odcinek | Przekrój / typ | Uwagi |
|---|---|---|
| akumulator → bezpiecznik → ESC | 14–16 AWG, silikon | wysoki prąd silnika; krótkie |
| ESC → silnik | fabryczne / 16 AWG | |
| węzeł 7,4 V → LM2596 | 18–20 AWG | |
| szyna 5 V → J_5V | 20 AWG | do ok. 2–3 A |
| zasilanie taśmy WS2813 | 20 AWG | do ~1,8 A |
| sygnały GPIO / I²C / UART | 24–26 AWG | jak najkrótsze, z dala od silnika |
| ESC / serwo | przewody serwo RC | złącza JR/Futaba |

### Etapy pracy

Każdy podzespół uruchamiać i testować osobno, dopiero potem integrować.

0. Przygotowanie: złącza, ustawienie LM2596, naładowanie akumulatora.
1. Podwozie i napęd bez ESP32: montaż, ESC + silnik, kalibracja, test testerem serwa.
2. Główny ESP32: zasilanie z 5 V, PWM na GPIO4/5, kalibracja środka skrętu.
3. Peryferia na płytce głównej: VL53L0X (XSHUT), taśma WS2813, diody LED, buzzer, DFPlayer + karta SD.
4. Kamera Xiao osobno: CameraWebServer, stały adres w hotspocie (sekcja 3).
5. Integracja w pojeździe: rozmieszczenie, wspólna masa, kondensatory, pobór prądu pod obciążeniem.
6. Firmware docelowy (sekcja 6), aplikacja (sekcje 7–11), testy zasięgu, opóźnień i failsafe, dokumentacja pracy.
