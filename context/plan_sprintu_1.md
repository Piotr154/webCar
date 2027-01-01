# WebCar — aplikacja mobilna: podział pracy i plan Sprintu 1

Stan: 2 stycznia 2027 · wersja dokumentu 1.41 · zgodna z kontekstem v2.73 i makietami z 31 XII (lista zmian na końcu)

## W skrócie

**Podzielcie aplikację na dwa moduły, a nie na „backend” i „UI”.** Każdy moduł robi jedna osoba — od wyglądu po logikę — a wspólne fundamenty mają jednego właściciela.

- **A — Jazda i łączność (propozycja: Piotrek):** moduł łączności z autem, symulator auta, ekran jazdy (01–07), sesje i statystyki.
- **B — Profile i ustawienia (propozycja: Jagoda):** wygląd (motyw, czcionki, komponenty), nawigacja, baza SQLite, ekrany 08–19.
- Przypisanie osób to tylko propozycja. Jeśli wolicie odwrotnie, zamieńcie litery — zadania się nie zmieniają.

**Plan:** 3 sprinty po 2 tygodnie i 3 dni buforu.

**Cel Sprintu 1:** na iPhonie działa szkielet aplikacji. Wszystkie ekrany są w nawigacji, Home pokazuje prawdziwy stan połączenia z symulatorem auta i aktywny profil z bazy, a prototyp ekranu jazdy wysyła 20 ramek `drv` na sekundę przy sterowaniu dwoma palcami.

**Gdy brakuje czasu,** przesuwacie zadania oznaczone „Może poczekać”.

**Uwaga na liczby i kod w opisach zadań:** to zapis ze Sprintu 1, więc część wartości się od tego czasu zmieniła (np. zwalnianie 6 s, ping z 3 pomiarów, REV ruszający wstecz zaraz po zahamowaniu). Aktualne stałe są w `src/config.ts` i w sekcji 12 kontekstu, a aktualne zachowanie w sekcjach 3, 4 i 7.

## Co jest w repo i co z tego wynika

Projekt aplikacji istnieje (Expo SDK 58): gotowe są ekrany Home z rysunkiem auta (B8, B10), Menu (B7), `/dev` (B9) i prototyp ekranu jazdy (A7), pozostałe są jeszcze zaślepkami; gotowe są też typy protokołu (A1), symulator auta (A2), łączność z pingiem i wskaźnikiem łącza (A3–A5), synchronizacja po połączeniu (A6), baza z profilami (B4, B5), komponenty bazowe (B6) i testy jednostkowe (A8, `npm test`) — aktualny stan prac jest w sekcji 8 kontekstu. Firmware ma tylko blokujący program testowy, a protokół v1.0 jest zamrożony (sekcja 9 kontekstu), ale firmware go jeszcze nie obsługuje. Dlatego aplikację trzeba na początku pisać pod symulator auta, a nie pod prawdziwe ESP32.

| Plik | Zawartość | Znaczenie dla aplikacji |
|---|---|---|
| `context/WebCar_kontekst.md` | sprzęt, łączność (sekcja 3), zachowanie funkcji (4, 7), stack i stan prac (8), protokół (9), ekrany (11), stałe (12) | główne źródło — zadania niżej odwołują się do jego sekcji |
| `context/WebCar_makiety.pdf` | makiety 25 stanów ekranów (01–19, w tym 05A), jedna strona = jeden stan; spis stron w sekcji 11 kontekstu | wygląd, teksty, układ; dokładne kolory w `src/theme.ts`; przy różnicy wygrywa opis z kontekstu |
| `context/plan_sprintu_1.md` | ten plik: podział pracy, harmonogram, zadania Sprintu 1 | każde zadanie to jedno issue na GitHubie z tym samym ID |
| `context/plan_sprintu_2.md` | zadania Sprintu 2 (zasady i kontrakt jak tutaj) | jak wyżej, tablica „WebCar — Sprint 2” |
| `context/plan_sprintu_3.md` | zadania Sprintu 3 (zasady i kontrakt jak tutaj) | jak wyżej, tablica „WebCar — Sprint 3” |
| `README.md` | uruchomienie projektu, komendy, struktura, decyzje (np. kursywa przez `skewX`) | pierwsze kroki po `git clone` |

Poza repo zostają materiały zespołu nieistotne dla aplikacji: stary plan sprzętowy z lipca (`WebCar_plan_pracy.pdf`, nieaktualna mapa pinów — obowiązuje kontekst), schemat, PCB/Gerber i kosztorys.

**Gdzie jest praca.** Najwięcej trudnej logiki siedzi w ekranie jazdy i w łączności; najwięcej ekranów — w profilach i ustawieniach.

| Obszar | Stany ekranów | Trudność | Co jest trudne |
|---|---|---|---|
| Ekran jazdy | 01–07 (9) | wysoka | drążek i pedał naraz (multi-touch), skręt proporcjonalny do wychylenia, pętla 20 Hz, model pedałów, CRUISE, E-STOP, auto-stop, CONNECTION LOST, GYRO, wideo MJPEG i CAMERA CONNECTION LOST (05A) |
| Łączność | — (używana wszędzie) | wysoka | wznawianie połączenia, ping co 0,25 s, wskaźnik 4 kresek, synchronizacja po połączeniu (cfg, radio, podświetlenie) |
| Ustawienia z autozapisem | 13, 14, 18, 18A, 19 (5) | średnia | zapis i wysyłanie zmian od razu (bez SAVE), podgląd podświetlenia na Light & sound, TEST HORN i NO CONNECTION, synchronizacja radia |
| Profile | 10–11B (5) | niska–średnia | dodawanie, zmiana nazwy, usuwanie, walidacja nazw |
| Home, Menu, Telemetry | 08, 08A, 09, 15–17 (6) | niska | wyświetlanie danych z bazy i telemetrii |

Najtrudniejsza logika jest spleciona z gestami na jednym ekranie (jazda). To przesądza o podziale pracy — niżej.

## Backend/UI czy ekran po ekranie? Ani jedno, ani drugie

**Rekomendacja: wariant 3 — dwa moduły z właścicielami.** Czysty podział backend/UI rozcina ekran jazdy na pół, a wspólna praca ekran po ekranie daje konflikty we wspólnym kodzie.

W tej aplikacji nie ma serwera. „Backend” to warstwa logiki w telefonie: WebSocket, SQLite, pętla sterowania. Jest jej mniej niż UI, ale jest najtrudniejsza i najmocniej splata się z ekranem jazdy.

| Kryterium | 1. Backend / UI | 2. Ekran po ekranie, oboje wszystko | 3. Dwa moduły (rekomendacja) |
|---|---|---|---|
| Ekran jazdy | rozcięty: gesty u jednej osoby, pętla 20 Hz u drugiej — ciągłe przekazywanie | robiony wspólnie albo przez jedną osobę bez ustaleń | w całości u A, razem z łącznością, od której zależy |
| Praca równoległa | tak, ale UI czeka na logikę przy każdym ekranie | trudna — oboje zmieniacie te same pliki | tak — moduły stykają się w 4 miejscach |
| Spójność wyglądu | dobra | słaba: dwa style, zdublowane komponenty | dobra — komponenty ma jedna osoba (B) |
| Obciążenie | nierówne: 25 stanów UI kontra cienka logika | równe | zbliżone: A ma mniej ekranów i trudniejszą logikę, B więcej prostszych ekranów |
| Ryzyko integracji | wysokie — wszystko łączy się pod koniec | średnie | niskie — każda funkcja działa od razu od ekranu do auta |
| Wiedza na obronę | każdy zna połowę każdego ekranu | oboje znacie wszystko, ale wolniej idzie | każdy zna swój moduł w całości, ale orientuje się też w kodzie drugiej osoby |

**Jak to działa w praktyce:**

1. Sprint 1 to fundamenty. A buduje łączność i symulator auta, B — wygląd, nawigację i bazę. Te fundamenty są od siebie niezależne, więc nikt na nikogo nie czeka.
2. Od Sprintu 2 każdy robi ekrany swojego modułu w całości (wygląd + logika). Fundamentów drugiej osoby używa przez ustalone funkcje (kontrakt w sekcji Sprintu 1).
3. Zawór bezpieczeństwa: jeśli po Sprincie 2 ktoś jest w tyle, ekran Telemetry (15–17) przechodzi do drugiej osoby.

### Każdy moduł ma jednego właściciela i styka się z drugim w 4 miejscach

| A — Jazda i łączność (Piotrek, propozycja) | Kontrakt (4 punkty styku) | B — Profile i ustawienia (Jagoda, propozycja) |
|---|---|---|
| Łączność: WebSocket, ping | A → B: status i kreski łącza | Motyw, czcionki, komponenty |
| Wskaźnik jakości łącza, synchronizacja | B → A: aktywny profil (cfg) | Nawigacja, Home, Menu |
| Symulator auta (Node) | A → B: `send()`, `onTelemetry()`, `setLed()`, sync | SQLite: profile i sesje |
| Ekran jazdy 01–07 | A → B: zapisane sesje jazdy | Profile, Drive settings (autozapis) |
| Sesje i statystyki | | Light & sound, Radio, Telemetry |

Moduł A rozmawia z autem (ESP32 + kamera Xiao; firmware: Wojtas i Wojtek) przez WebSocket i wideo MJPEG.

Tylko A rozmawia z autem. B korzysta z łączności przez `useConnection()`, `send()`, `onTelemetry()` oraz dwie funkcje synchronizacji (`syncActiveProfile()`, `setLed()`), a A czyta profile przez `getActiveProfile()`.

## Harmonogram: 6 tygodni

3 sprinty po 2 tygodnie i 3 dni buforu.

| | Sprint 1 | Sprint 2 | Sprint 3 | Bufor |
|---|---|---|---|---|
| **A** (Piotrek) | Łączność + symulator; wskaźnik łącza, sync cfg i LED; prototyp jazdy 20 Hz | Ekran jazdy STICK; CRUISE, E-STOP, pedały; CONNECTION LOST, menu | GYRO (04), kamera (05, 05A); sesje i statystyki; tempomat z auto-stopem | Tylko poprawki. **Aplikacja gotowa** |
| **B** (Jagoda) | Motyw, czcionki, menu; SQLite + profil DRIVER; Home (08, 08A) | Profile (10–11B); Drive settings (13); Light & sound, Radio | Telemetry (15–17); safe area, dopracowanie; zrzuty ekranów do pracy | |
| **Razem** (+ Wojtas i Wojtek) | Protokół v1; demo | Protokół v1.1; plan Sprintu 3 | Przeniesione ze Sprintu 2: test hotspot + ESP32 (W3), jazda z apki z kołami w powietrzu (W5), demo Sprintu 2 (W6); testy na aucie, poprawki; koniec funkcji; nagranie demo | |

Kolejność jest celowa: najbardziej ryzykowne rzeczy (łączność, multi-touch, jazda) idą najwcześniej, a ekrany formularzowe później. Sprint 1 jest rozpisany niżej, Sprint 2 — w `context/plan_sprintu_2.md`, a Sprint 3 — w `context/plan_sprintu_3.md`.

## Zasady pracy

Gałąź `main` zawsze działa na iPhonie.

- **Repo:** `Piotr154/webCar` na GitHubie. Praca na gałęziach `a/A3-connection`, `b/B4-sqlite` (osoba + ID zadania). Pull request → merge.
- **Commity i PR po polsku.** Opis commita i tytuł PR: `ID: co zmienia`, np. `A2: symulator auta`. Zmiany samej dokumentacji: `Kontekst v2.22, plan 1.5: co zmienia`. W opisie PR krótko, co się zmienia, i linijka `Closes #10` z numerem issue zadania — GitHub zamknie je po merge'u. Numer issue to nie ID zadania (A2 = #10), sprawdź go na tablicy.
- **Tablica:** osobna tablica GitHub Projects na każdy sprint („WebCar — Sprint 1”, „WebCar — Sprint 2”, „WebCar — Sprint 3”) z kolumnami Todo / In Progress / Done. Każde zadanie z planu sprintu to jedno issue z tym samym ID i etykietą sprintu (`sprint-1`, `sprint-2`, `sprint-3`).
- **Kod:** TypeScript bez przesady — wystarczą typy protokołu i profilu. Nazwy w kodzie po angielsku, formatowanie Prettier. Wszystkie stałe aplikacji z sekcji 12 kontekstu w jednym pliku `src/config.ts`.
- **Kontrakt:** pliki `src/connection/protocol.ts`, `src/connection/connection.ts`, `src/connection/sync.ts`, `src/db/profiles.ts` i oba konteksty zmienia tylko właściciel.
- **Zmiana protokołu:** aktualizacja sekcji 9 kontekstu, podbicie wersji `fw` i wiadomość do Wojtasa i Wojtka.

**Definition of Done — każde zadanie:**

- [ ] działa na prawdziwym iPhonie w Expo Go, nie tylko w symulatorze iOS;
- [ ] w konsoli Metro nie ma czerwonych błędów ani żółtych ostrzeżeń z waszego kodu;
- [ ] spełnia wszystkie punkty „Gotowe, gdy” z opisu zadania;
- [ ] ekran porównany z makietą (zrzut ekranu w PR);
- [ ] PR zmergowany do `main`.

## Sprint 1: fundamenty

**Cel:** szkielet aplikacji na iPhonie połączony z symulatorem auta. To zamyka największe ryzyka techniczne (łączność, multi-touch, czcionki) przed budową pełnego ekranu jazdy.

**Demo — scenariusz do odegrania na iPhonie:**

1. Pierwszy start aplikacji (pusta baza) → Home: HELLO DRIVER, kafelki DRIVER, STICK, 30 % (profil startowy z sekcji 7).
2. Symulator wyłączony → CONNECTION: OFFLINE, przycisk DRIVE nieaktywny.
3. Start symulatora → w ciągu 2 s ONLINE z 4 kreskami; w konsoli symulatora pojawia się `cfg` profilu DRIVER i `act led` z `on: 0`.
4. Klawisz `p` w symulatorze (pauza telemetrii) → po 0,5 s jedna kreska, po 2 s OFFLINE. Ponownie `p` → ONLINE bez dotykania telefonu.
5. Menu → wejście na każdy ekran (na razie nagłówek i napis TODO) i powrót.
6. DRIVE → ekran poziomy. FWD jednym palcem i drążek drugim jednocześnie; symulator pokazuje ok. 20 ramek/s, rosnące `g` i `s` zmieniające się płynnie z wychyleniem gałki (małe wychylenie = mała wartość, krawędź drążka = ±100).

**Struktura projektu i właściciele:**

```
webCar/
├─ src/
│  ├─ app/                  ekrany (expo-router)
│  │  ├─ _layout.tsx        czcionki, providery, Stack         B (+A: ConnectionProvider, start)
│  │  ├─ index.tsx          08 Home                            B
│  │  ├─ menu.tsx           09 Menu                            B
│  │  ├─ drive.tsx          01–07 Jazda (z pętlą 20 Hz)        A
│  │  ├─ profiles.tsx       10–11B Profile                     B
│  │  ├─ drive-settings.tsx 13                                 B
│  │  ├─ light-sound.tsx    14 (+19)                           B
│  │  ├─ radio.tsx          18, 18A                            B
│  │  ├─ telemetry.tsx      15–17                              B
│  │  └─ dev.tsx            katalog komponentów (tylko dev)    B
│  ├─ config.ts             adresy + stałe aplikacji z sekcji 12   A
│  ├─ theme.ts              kolory, czcionki, odstępy          B
│  ├─ navigation.ts         openMenu, navigateFromMenu         B
│  ├─ components/           wspólne komponenty UI              B
│  │  └─ drive/             elementy ekranu jazdy (01–07)      A
│  ├─ connection/           protocol, connection, linkQuality, sync   A
│  ├─ drive/                model pedałów, skręt (czyste funkcje)  A
│  ├─ db/                   db, profiles (B), sessions (A, Sprint 3)
│  └─ state/                ConnectionContext (A), ProfileContext (B)
└─ tools/mock-car/          symulator auta (Node.js)           A
```

**Kontrakt między A i B** — ustalcie go w pierwszych dniach; dopóki druga część nie jest gotowa, używajcie tymczasowych stałych wartości.

```ts
// src/connection/connection.ts — właściciel A
export type ConnStatus = 'online' | 'offline';
export function startConnection(): void;
export function send(msg: AppToCar): boolean;          // false = brak połączenia, nic nie wysłano
export function retryNow(): void;
export function onTelemetry(cb: (t: TelMsg) => void): () => void;       // zwraca funkcję wypisania
export function onStatusChange(cb: (s: ConnStatus) => void): () => void;
export function getPingAvg(): number | null;          // średnia z 3 ostatnich RTT; null = brak pomiaru (— MS)
export function getStatus(): ConnStatus;              // bieżący status (provider pyta co 250 ms)

// src/connection/sync.ts — właściciel A (zadanie A6)
export function syncActiveProfile(): Promise<void>;   // cfg aktywnego profilu + sprawdzenie radia
export function setLed(on: 0 | 1): void;              // stan taśmy; ponawiany po połączeniu

// src/state/ConnectionContext.tsx — A
useConnection(): { status: ConnStatus; bars: 0 | 1 | 2 | 3 | 4 }
// pingMs, telemetry, send, retryNow dojdą w zadaniach, które ich użyją (Sprint 2–3);
// send, retryNow i onTelemetry można też importować wprost z connection.ts

// src/db/profiles.ts — właściciel B
export type Profile = { id: number; name: string; steering: 'STICK' | 'GYRO'; camera: boolean;
  blinkers: boolean; powerLimit: number; autostopCm: number; ledColor: string;
  brightness: number; horn: number; volume: number; radio: number };
export function getActiveProfile(): Promise<Profile>;
export function getProfiles(): Promise<Profile[]>;
// … reszta funkcji w zadaniu B4

// src/state/ProfileContext.tsx — B
useProfiles(): { profiles: Profile[]; activeProfile: Profile | null;
                 activate; create; rename; remove; update; reload }
```

**Zadania Sprintu 1** — szczegóły każdego zadania w kolejnych sekcjach.

| ID | Zadanie | Kto | Zależy od | Priorytet | Status |
|---|---|---|---|---|---|
| W1 | Kickoff i setup projektu (razem) | A+B | — | Musi | Gotowe |
| W2 | Protokół v1 uzgodniony z Wojtasem i Wojtkiem | A+B | — | Musi | Gotowe |
| A1 | Typy protokołu i `config.ts` | A | W1, W2 | Musi | Gotowe |
| A2 | Symulator auta | A | A1 | Musi | Gotowe |
| A3 | Moduł łączności | A | A1, A2 | Musi | Gotowe |
| A4 | Ping i wskaźnik jakości łącza | A | A3 | Musi | Gotowe |
| A5 | `ConnectionProvider` i `useConnection` | A | A3, A4 | Musi | Gotowe |
| A6 | Synchronizacja po połączeniu (profil, radio, LED) | A | A3, B4 | Musi | Gotowe |
| A7 | Prototyp ekranu jazdy (multi-touch, 20 Hz, skręt stopniowy) | A | A3, B3 | Musi | Gotowe |
| A8 | Testy jednostkowe (Jest) | A | A4, A7 | Może poczekać | Gotowe |
| B1 | Czcionki i test kursywy | B | W1 | Musi | Gotowe |
| B2 | Motyw z makiet (`theme.ts`) | B | W1 | Musi | Gotowe |
| B3 | Nawigacja i ekrany-zaślepki | B | W1 | Musi | Gotowe |
| B4 | Baza SQLite i repozytorium profili | B | W1 | Musi | Gotowe |
| B5 | `ProfileProvider` i `useProfiles` | B | B4 | Musi | Gotowe |
| B6 | Komponenty bazowe | B | B1, B2 | Musi | Gotowe |
| B7 | Ekran Menu (09) | B | B3, B6 | Musi | Gotowe |
| B8 | Ekran Home (08, 08A) | B | B5, B6, A5 | Musi | Gotowe |
| B9 | Ekran `/dev` — katalog komponentów | B | B6 | Może poczekać | Gotowe |
| B10 | Rysunek auta na Home | A (moduł B, uzgodnione z Jagodą) | B8 | Może poczekać | Gotowe |
| W3 | Test na sprzęcie: hotspot + ESP32 + aplikacja | A+B | A3, firmware | Musi | Przeniesione do Sprintu 3 |
| W4 | Demo, plan Sprintu 2 | A+B | wszystkie | Musi | Gotowe |

## Sprint 1 — zadania wspólne

### W1 — Kickoff i setup projektu (razem)

**A + B · przy jednym laptopie (pair programming)**

**Po co:** jeden wspólny, działający projekt, zanim każde zacznie swoją część. Inaczej powstaną dwa różne setupy.

1. A zakłada repo `Piotr154/webCar` na GitHubie i dodaje B jako współpracownika.
2. Tworzycie projekt z domyślnego szablonu (TypeScript + expo-router) i czyścicie przykładowe ekrany. Jeśli skryptu `reset-project` nie ma w szablonie, usuńcie przykłady ręcznie.

   ```bash
   npx create-expo-app@latest webcar-app
   cd webcar-app
   npm run reset-project
   ```

3. Instalujecie biblioteki ze stacku (sekcja 8 kontekstu). `npx expo install` dobiera wersje zgodne z Expo Go:

   ```bash
   npx expo install expo-sqlite react-native-webview expo-sensors expo-screen-orientation \
     expo-keep-awake react-native-gesture-handler react-native-safe-area-context \
     react-native-svg expo-font expo-splash-screen
   npx expo install @expo-google-fonts/saira-condensed @expo-google-fonts/jetbrains-mono
   ```

4. W `app.json` ustawiacie `"orientation": "default"` — pionową orientację blokuje kod, bo ekran jazdy musi móc przejść w poziom. Od razu dopisujecie wpisy z „Pułapek iOS” (sekcja 8), żeby nie zapomnieć o nich przy development buildzie:

   ```json
   "ios": {
     "supportsTablet": false,
     "infoPlist": {
       "NSLocalNetworkUsageDescription": "WebCar łączy się z pojazdem w sieci lokalnej.",
       "NSAppTransportSecurity": { "NSAllowsLocalNetworking": true }
     }
   }
   ```

5. Tworzycie foldery ze struktury projektu (sekcja Sprint 1) z pustym plikiem `.gitkeep` w każdym — Git nie zapisuje pustych folderów.
6. Dodajecie Prettier: `npm i -D prettier` i plik `.prettierrc` z treścią `{ "singleQuote": true }`.
7. Każde uruchamia `npx expo start` i otwiera aplikację w Expo Go na iPhonie (kod QR aparatem). Jeśli telefon nie widzi laptopa: `npx expo start --tunnel`.
8. Zakładacie tablicę GitHub Projects i przepisujecie na nią zadania W1–W4, A1–A8, B1–B9.

**Gotowe, gdy:**

- [ ] projekt jest na `main` i oboje uruchamiacie go na iPhonie z czystego `git clone`
- [ ] `npx tsc --noEmit` przechodzi bez błędów
- [ ] tablica z zadaniami Sprintu 1 istnieje, każde zadanie ma właściciela

### W2 — Protokół v1 uzgodniony z Wojtasem i Wojtkiem

**A (prowadzi) + B + Wojtas i Wojtek**

**Po co:** sekcja 9 jest oznaczona [PROPOZYCJA]. Bez zamrożonego protokołu symulator i firmware się rozjadą, a błąd wyjdzie dopiero na aucie.

1. Przejdźcie razem każdy wiersz tabel z sekcji 9 i rozstrzygnijcie:
   - czy `hello` przychodzi od razu po połączeniu i jaka wersja `fw` (propozycja: `"1.0"`);
   - konkretna częstotliwość `tel` z zakresu 5–10 Hz (propozycja: 10 Hz);
   - format `led`: tekst `"#RRGGBB"`, 7 kolorów z makiet: `#639922`, `#2FC6DE`, `#F0B429`, `#FF4438`, `#C0308A`, `#7A3CE8`, `#F2F3F4`;
   - `d1` / `d2`: `-1` = nic w zasięgu, `null` = błąd czujnika — czy firmware umie wysłać `null`;
   - `cfg` z częścią pól zmienia tylko przysłane pola (aplikacja po połączeniu i tak wysyła wszystkie pola — sekcja 7);
   - `ping` co ok. 0,5 s na każdym ekranie to także znak obecności aplikacji: firmware po ok. 2 s bez żadnej wiadomości zamyka WebSocket, a po zamknięciu połączenia gasi taśmę (sekcje 6 i 9);
   - drugi klient WebSocket (np. po wznowieniu połączenia) — propozycja: nowe połączenie zastępuje stare;
   - `act horn` zawsze bez numeru — gra dźwięk z `cfg.horn`, także przy TEST HORN (wybór dźwięku zapisuje się i wysyła od razu, sekcja 9);
   - **skręt stopniowy:** `s` w `drv` to liczba całkowita −100…100; firmware przelicza ją liniowo na 1250…1750 µs (`1500 + s × 2,5`) i obcina wartości spoza zakresu; kierunkowskaz włącza się przy \|s\| ≥ ok. 30 i gaśnie poniżej ok. 20 (sekcje 4, 9 i 12).
2. Zapiszcie decyzje w sekcji 9 pliku kontekstu, usuńcie [PROPOZYCJA] i dopiszcie „Protokół v1.0 — zamrożony”.

**Gotowe, gdy:**

- [ ] sekcja 9 jest zaktualizowana, a Wojtas i Wojtek potwierdzili ją na czacie (w tym skręt −100…100)

### W3 — Pierwszy test na sprzęcie: hotspot iPhone'a + ESP32 + aplikacja

**A + B + Wojtas albo Wojtek · gdy firmware ma serwer WebSocket**

**Przeniesione do Sprintu 3** (wcześniej do Sprintu 2): płytka główna jest zamówiona i czekamy na nią, więc w Sprintach 1 i 2 nie było na czym testować. Kroki niżej bez zmian.

**Po co:** to pierwszy punkt z listy „Do sprawdzenia na sprzęcie” (sekcja 12). Potwierdza adresy `172.20.10.x` i daje pierwsze prawdziwe RSSI i ping.

**Warunek:** ESP32 łączy się z hotspotem ze stałym IP `172.20.10.13`, ma `WiFi.setSleep(false)` i serwer `/ws`, który wysyła `hello` i `tel` (wartości mogą być sztuczne) oraz odpowiada `pong`.

1. iPhone: Ustawienia → Hotspot osobisty. Nazwa i hasło jak w firmware, włączone „Pozwalaj innym na łączenie” i „Maksymalizuj zgodność”. Zostawcie otwarty ekran hotspotu.
2. Włączcie ESP32. Jeśli firmware serwuje stronę, otwórzcie `http://172.20.10.13/` w Safari na tym iPhonie.
3. Laptop łączy się z tym samym hotspotem, `npx expo start`, aplikacja w Expo Go na tym samym iPhonie.
4. W `src/config.ts` ustawcie `USE_MOCK = false`. Home ma pokazać ONLINE w ciągu 2 s.
5. Reset ESP32 przyciskiem → OFFLINE, a potem samo ONLINE, bez dotykania telefonu. To samo po odcięciu zasilania ESP32 na ok. 10 s: ONLINE ma wrócić w ok. 3 s od chwili, gdy ESP32 znowu połączy się z hotspotem (A3, krok 12).
6. Zmierzcie RSSI i ping w trzech miejscach: 1 m, 5 m, inny pokój. Wpiszcie wyniki do sekcji 12.
7. Napędu nie testujcie (ESC odłączony). Można sprawdzić samo serwo skrętu z prototypu A7, jeśli firmware obsługuje już `drv` — w tym, czy koła skręcają stopniowo razem z gałką.

**Gotowe, gdy:**

- [ ] potwierdzone, że auto ma adres z zakresu `172.20.10.x` i aplikacja się z nim łączy
- [ ] po resecie i po odcięciu zasilania ESP32 aplikacja sama wraca do ONLINE
- [ ] pomiary RSSI i pingu są zapisane w kontekście
- [ ] lista problemów trafiła do Wojtasa i Wojtka

### W4 — Demo, plan Sprintu 2

**A + B · koniec Sprintu 1**

**Demo zaliczone (30 XI):** wszystkie 6 punktów scenariusza przeszły na iPhonie z symulatorem, nic nie przechodzi do Sprintu 2. **Gotowe (11 XII):** zadania Sprintu 2 są na tablicy „WebCar — Sprint 2” z właścicielami.

1. Odegrajcie scenariusz demo z sekcji Sprint 1, punkt po punkcie. Co nie działa, przechodzi do Sprintu 2.
2. Rozpiszcie zadania Sprintu 2 w tym samym formacie co tutaj (cele w harmonogramie).

**Gotowe, gdy:**

- [ ] zadania Sprintu 2 są na tablicy z właścicielami

## Sprint 1 — zadania Osoby A (jazda i łączność)

### A1 — Typy protokołu i config.ts

**A · zależy od: W1, W2**

**Po co:** jedno miejsce z każdą wiadomością protokołu i każdą stałą aplikacji z sekcji 12. Literówka w nazwie pola wyjdzie przy kompilacji, a nie na aucie.

1. `src/connection/protocol.ts` — typy wszystkich wiadomości z sekcji 9:

   ```ts
   export type DrvMsg = { t: 'drv'; g: number; s: number; c: 0 | 1 };   // g, s: liczby całkowite −100…100
   export type ActMsg =
     | { t: 'act'; a: 'horn' }                          // dźwięk z cfg.horn
     | { t: 'act'; a: 'led'; on: 0 | 1 }
     | { t: 'act'; a: 'estop'; on: 0 | 1 }
     | { t: 'act'; a: 'radio'; n: number };             // 0 = stop
   export type CfgMsg = { t: 'cfg'; limit?: number; stop?: number; blk?: 0 | 1;
     led?: string; bri?: number; vol?: number; horn?: number };
   export type PingMsg = { t: 'ping'; id: number };
   export type AppToCar = DrvMsg | ActMsg | CfgMsg | PingMsg;

   export type HelloMsg = { t: 'hello'; fw: string };
   export type TelMsg = { t: 'tel'; d1: number | null; d2: number | null; rssi: number;
     temp: number; es: 0 | 1; as: 0 | 1; r: number };
   export type PongMsg = { t: 'pong'; id: number };
   export type CarToApp = HelloMsg | TelMsg | PongMsg;
   ```

2. W tym samym pliku `parseCarMessage(text: string): CarToApp | null` — `JSON.parse` w `try/catch`. Dla zepsutego JSON-a albo nieznanego `t` zwraca `null` i robi `console.warn`.
3. `src/config.ts`:

   ```ts
   import Constants from 'expo-constants';

   export const USE_MOCK = true;                    // false = prawdziwe auto
   const MOCK_HOST = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';  // IP laptopa, z którego Expo Go pobrało aplikację
   export const CAR_WS_URL = USE_MOCK ? `ws://${MOCK_HOST}:8080/ws` : 'ws://172.20.10.13/ws';
   export const CAMERA_URL = 'http://172.20.10.14:81/stream';

   // Stałe z sekcji 12 [SZACUNEK] — zmieniamy tylko tutaj
   export const DRV_INTERVAL_MS = 50;               // ramki drv 20 Hz
   export const PING_INTERVAL_MS = 250;             // ping na każdym ekranie
   export const RECONNECT_DELAY_MS = 1000;
   export const TEL_STALE_MS = 500;                 // > 0,5 s bez telemetrii = 1 kreska
   export const TEL_LOST_MS = 1000;                 // > 1 s = OFFLINE / CONNECTION LOST
   export const TEL_DEAD_MS = 3000;                 // 3 s = porzuć połączenie i połącz od nowa (A3, krok 12)
   export const CAMERA_RETRY_MS = 3000;             // ponowne otwarcie strumienia (05A)
   export const LINK_LEVELS = [                     // od najlepszego; decyduje gorszy pomiar
     { bars: 4, minRssi: -55, maxPing: 30 },
     { bars: 3, minRssi: -65, maxPing: 50 },
     { bars: 2, minRssi: -75, maxPing: 100 },
   ] as const;
   export const ACCEL_0_100_MS = 4000;
   export const DECEL_100_0_MS = 6000;
   export const BRAKE_100_0_MS = 3000;
   export const STICK_DEADZONE = 0.15;              // strefa martwa drążka (ułamek promienia): s = 0
   export const GYRO_DEADZONE_DEG = 3;              // strefa martwa przechyłu: s = 0
   export const GYRO_MAX_DEG = 30;                  // przechył dający pełny skręt (s = ±100)
   export const GYRO_SMOOTHING = 0.3;               // wygładzanie: s += k × (cel − s) co ramkę
   export const ESTOP_HOLD_MS = 1000;
   ```

**Gotowe, gdy:**

- [ ] B importuje typy i stałe, `npx tsc --noEmit` przechodzi
- [ ] żadna z tych liczb nie występuje na sztywno w innym pliku

### A2 — Symulator auta

**A · zależy od: A1**

**Po co:** firmware ma dziś tylko program testowy. Symulator mówi tym samym protokołem co ESP32, więc całą aplikację da się zbudować i przetestować bez auta, włącznie z utratą połączenia. Przyda się też Wojtasowi i Wojtkowi jako wzorzec.

1. Folder `tools/mock-car`, w nim `npm init -y` i `npm i ws`.
2. `tools/mock-car/server.js` (Node + `ws`, port 8080, ścieżka `/ws`) — kod jest w repo, tu tylko co robi:
   - po połączeniu `hello`, potem `tel` co 100 ms; `pong` na `ping`;
   - `drv`: E-STOP i blokada auto-stopu zerują moc, skręt obcięty do ±100; failsafe po 1 s bez `drv` (moc 0, koła prosto, `c` = 0, a gdy ostatnie `g` ≠ 0 — także E-STOP);
   - `act` zapisuje E-STOP, LED i radio; `act` i `cfg` wypisuje w konsoli, `drv` tylko jako statystykę co sekundę (liczba ramek, najdłuższa przerwa i bieżące `g`, `s`, `c`);
   - nowe połączenie zastępuje stare (`zamykam poprzednie połączenie` w konsoli) i zaczyna ze zgaszonym podświetleniem.
3. Klawisze: `p` pauza telemetrii (utrata łącza), `k` zerwanie połączenia, `l` opóźnienie `pong` +120 ms, `w` słaby sygnał (RSSI −80), `e` błąd przedniego czujnika, `a` auto-stop (tylko przy `c` = 1; `as` = 1 aż do ramki `drv` z `g` = 0, jak w sekcji 4), `r` radio gra / nie gra (test synchronizacji radia w A6), `q` wyjście. Opisane w `tools/mock-car/README.md`.
4. Symulator, tak jak firmware (sekcja 6), zamyka połączenie po 1 s bez żadnej wiadomości od aplikacji (odliczanie od nawiązania połączenia), a po zamknięciu połączenia gasi podświetlenie — w konsoli widać wtedy `LED OFF`. Progi zamykania połączenia i failsafe sprawdzane co 10 ms, więc oba działają praktycznie równo po 1 s.
5. Test bez aplikacji: `npx wscat -c ws://localhost:8080/ws -x '{"t":"ping","id":1}' -w 2` — `wscat` wysyła ping zaraz po połączeniu i czeka 2 s. W Windows PowerShell cudzysłowy trzeba poprzedzić znakiem `\`: `-x '{\"t\":\"ping\",\"id\":1}'`. Ma wrócić `pong`, a bez kolejnych wiadomości symulator po ok. 1 s zamyka połączenie — tak ma być.

**Gotowe, gdy:**

- [ ] test z `wscat` przechodzi i widać ramki `tel` co 100 ms
- [ ] README opisuje uruchomienie i klawisze

### A3 — Moduł łączności

**A · zależy od: A1, A2**

**Po co:** jedno miejsce, które utrzymuje połączenie z autem (sekcja 3: `send`, `onTelemetry`, `onStatusChange`). Reszta aplikacji nie zna szczegółów WebSocketa.

1. `src/connection/connection.ts` jako zwykły moduł, nie komponent. Zmienne na poziomie modułu: `ws`, `status`, `lastTelAt`, `connectStartedAt`, `reconnectTimer`, zbiory słuchaczy (`Set`).
2. `startConnection()` wołana raz w `src/app/_layout.tsx`. Flaga `started` chroni przed podwójnym startem po Fast Refresh.
3. `connect()`: `const socket = new WebSocket(CAR_WS_URL); ws = socket; lastTelAt = 0;` (telemetria starego gniazda nie daje `online` nowemu) i `connectStartedAt = Date.now()` (krok 12). W `onmessage` — `parseCarMessage`; dla `tel` ustaw `lastTelAt = Date.now()` i wywołaj słuchaczy; dla `hello` zaloguj `fw` (żaden ekran go nie pokazuje, więc moduł go nie przechowuje).
4. `onclose` i `onerror` (jedna funkcja dla obu): najpierw `if (socket !== ws) return;` (zdarzenia starego gniazda ignorujemy), potem `ws = null` i `scheduleReconnect()`. Tak samo `onmessage` ignoruje stare gniazdo.
5. `scheduleReconnect()`: `setTimeout(connect, RECONNECT_DELAY_MS)`, timer zapisany w `reconnectTimer`. Jeden timer naraz gwarantuje sprawdzenie `socket !== ws` z kroku 4: po pierwszym zdarzeniu `ws` jest `null`, więc drugie (np. `onclose` po `onerror`) nic nie robi.
6. Status: `setInterval` co 250 ms. `ws` otwarte i `Date.now() - lastTelAt < TEL_LOST_MS` → `online`, inaczej `offline`. Słuchaczy `onStatusChange` wołaj tylko przy zmianie.
7. `retryNow()` (RETRY w okienku CONNECTION LOST, makieta 06): wyczyść timer, ustaw `ws = null`, potem `old.close()` — kolejność ważna: `onclose` starego gniazda trafi na `socket !== ws` i nie zaplanuje ponownego łączenia. Potem od razu sprawdź status (krok 6), żeby słuchacze dostali `offline` — inaczej po bardzo szybkim ponownym połączeniu synchronizacja (A6) by nie ruszyła. Na koniec `connect()`.
8. `send(msg)`: gdy `ws?.readyState === WebSocket.OPEN` → `ws.send(JSON.stringify(msg))` i `true`; inaczej `false`.
9. `onTelemetry` i `onStatusChange` dodają funkcję do zbioru i zwracają funkcję, która ją usuwa.
10. `AppState` z `react-native`: przejście w tło → zamknij gniazdo tak jak w `retryNow` (wyczyszczony timer, `ws = null`, `close()`), ale bez ponownego łączenia. Pingu nie trzeba osobno zatrzymywać — bez otwartego gniazda sam nie idzie (A4). Failsafe zatrzyma auto, a firmware zgasi taśmę (sekcja 6) — tak ma być. Powrót → `connect()`, tylko gdy aplikacja była w `background` (flaga `inBackground`): iOS przechodzi przez `inactive` (np. centrum sterowania) bez zamykania połączenia, a ponowne łączenie otworzyłoby wtedy drugie gniazdo.
11. Logi z prefiksem `[conn]`: open, close (tylko gdy połączenie się wcześniej otworzyło — nieudane próby nie dublują logów), hello fw=…, reconnect, dead (krok 12), online / offline, background.
12. Martwe połączenie — `dropDeadSocket()`, `setInterval` co 250 ms: gdy `ws` istnieje, a od ostatniej telemetrii i od startu łączenia (`Math.max(lastTelAt, connectStartedAt)`) minęło `TEL_DEAD_MS`, zaloguj `dead` i wywołaj `retryNow()`. Nie czekamy na `onclose`, bo po nagłym zaniku zasilania auta może przyjść bardzo późno. Nie sprawdzamy, czy gniazdo jest otwarte: próba połączenia z wyłączonym autem też może długo wisieć bez błędu.

**Gotowe, gdy (test z symulatorem):**

- [ ] start aplikacji przy działającym symulatorze → `online` w mniej niż 2 s
- [ ] klawisz `k` → aplikacja łączy się ponownie w ok. 1–2 s
- [ ] klawisz `p` na dłużej niż 3 s → `offline` po 1 s, potem co ok. 3 s `[conn] dead` i nowe połączenie (`klient połączony` w symulatorze); ponownie `p` → `online` samo
- [ ] symulator zatrzymany (Ctrl+C) → `offline` po 1 s, próby co 1 s bez zalewania logów; ponowny start symulatora → `online` samo
- [ ] po kilku Fast Refresh w konsoli symulatora nie pojawia się `zamykam poprzednie połączenie` (aplikacja nie otwiera drugiego połączenia)
- [ ] aplikacja w tle → `[conn] background`; powrót → `online`. `FAILSAFE` w symulatorze sprawdzony w A7 (wymaga ramek `drv`), a `LED OFF` — Sprint 2 (taśmę włącza dopiero przycisk LED albo ekran Light & sound)

### A4 — Ping i wskaźnik jakości łącza

**A · zależy od: A3**

**Po co:** cztery kreski na Home i na ekranie jazdy (sekcja 3) oraz ping w ms. Ping jest też dla firmware znakiem, że aplikacja jest połączona (gaszenie taśmy, sekcja 6).

1. W module łączności co `PING_INTERVAL_MS` (0,25 s), na każdym ekranie, wysyłaj `{ t: 'ping', id }` (rosnące `id`) przez `send()` i zapisz czas wysłania w `Map` tylko, gdy `send()` zwróci `true`. Bez otwartego gniazda (także w tle) ping po prostu nie idzie — osobne zatrzymywanie nie jest potrzebne.
2. Przy `pong`: `rtt = Date.now() - sentAt`. Trzymaj 3 ostatnie RTT (zerowane przy każdym nowym połączeniu). Usuwaj z mapy pingi starsze niż 3 s.
3. `getPingAvg()`: średnia z zapisanych RTT, zaokrąglona do ms; `null`, gdy nie ma pomiarów albo przez 3 s nie przyszedł żaden `pong` — UI pokaże „— MS”.
4. `src/connection/linkQuality.ts` — czysta funkcja bez Reacta:

   ```ts
   export function computeLinkBars(rssi: number | null, pingAvg: number | null,
                                   msSinceTel: number): 0 | 1 | 2 | 3 | 4 {
     if (msSinceTel > TEL_LOST_MS) return 0;                  // CONNECTION LOST: kreski zgaszone
     if (msSinceTel > TEL_STALE_MS || rssi === null) return 1;
     for (const l of LINK_LEVELS) {
       if (rssi >= l.minRssi && (pingAvg === null || pingAvg <= l.maxPing)) return l.bars;
     }
     return 1;
   }
   ```

5. Na Sprint 2 (razem z kafelkiem pingu na ekranie jazdy — jedynym miejscem, które jej używa; Home pokazuje same kreski): `pingColor(bars)` — 4 i 3 kreski: biały, 2: żółty (accent), 1: czerwony (danger).

**Oczekiwane wyniki:**

| RSSI (dBm) | Ping, średnia z 3 (ms) | Bez telemetrii (s) | Kreski | Dlaczego |
|---|---|---|---|---|
| −50 | 20 | 0,1 | 4 | spełnia progi 4 kresek |
| −50 | 45 | 0,1 | 3 | decyduje ping |
| −70 | 20 | 0,1 | 2 | decyduje RSSI |
| −80 | 20 | 0,1 | 1 | RSSI poniżej −75 |
| −50 | 120 | 0,1 | 1 | ping powyżej 100 |
| −50 | 20 | 0,7 | 1 | ponad 0,5 s bez telemetrii |
| −50 | 20 | 2,5 | 0 | CONNECTION LOST |
| −60 | brak | 0,1 | 3 | bez pingu liczy się samo RSSI |

**Gotowe, gdy:**

- [ ] wszystkie przypadki z tabeli dają oczekiwany wynik (testy w A8 albo ręcznie)
- [ ] połączenie z symulatorem nie zrywa się co ok. 1 s (ping co 0,25 s jest znakiem obecności aplikacji)

Klawisze `l` i `w` symulatora sprawdzamy w A5 — dopiero wtedy Home pokazuje kreski.

### A5 — ConnectionProvider i useConnection

**A · zależy od: A3, A4**

**Po co:** ekrany B dostają stan połączenia jednym hookiem, bez przerysowywania ekranu przy każdej ramce telemetrii (10 razy na sekundę).

1. `src/state/ConnectionContext.tsx`: provider subskrybuje `onTelemetry`; RSSI i czas ostatniej ramki w `useRef` (bez renderu przy każdej ramce).
2. `setInterval` co 250 ms liczy `{ status, bars }` — `status` z `getStatus()`, `bars` z `computeLinkBars(rssi, getPingAvg(), czas od ostatniej ramki)` — i robi `setState` tylko przy zmianie (funkcja w `setState` zwraca poprzedni obiekt, gdy nic się nie zmieniło). Provider pyta o status zamiast słuchać `onStatusChange`, bo montuje się dopiero po załadowaniu czcionek i mógłby przegapić przejście na `online`.
3. `useConnection()` zwraca ten stan; poza providerem rzuca błąd (jak `useProfiles()`).
4. Provider wstawiasz do `src/app/_layout.tsx` — to plik B, więc uzgodnij zmianę.
5. Na Sprint 2: ekran jazdy reaguje na `as` i `es` natychmiast, więc subskrybuje `onTelemetry` bezpośrednio, nie przez kontekst.

**Gotowe, gdy:**

- [ ] B używa `useConnection()` na Home
- [ ] tymczasowy `console.log` w `HomeScreen` pokazuje najwyżej ok. 4 rendery na sekundę (`console.count` nie trafia do terminala Metro)
- [ ] symulator, klawisz `l` → po ok. 0,75–1 s jedna kreska na Home (średnia z 3 pingów co 0,25 s); ponownie `l` → wraca do 4 (kryterium z A4)
- [ ] klawisz `w` → jedna kreska na Home (kryterium z A4)

### A6 — Synchronizacja po połączeniu: profil, radio, podświetlenie

**A · zależy od: A3, B4**

**Po co:** sekcja 7 — po każdym połączeniu auto dostaje ustawienia aktywnego profilu i właściwy stan podświetlenia. Źródłem prawdy jest zawsze profil w telefonie.

1. `src/connection/sync.ts`: `profileToCfg(p: Profile): CfgMsg` — `limit` ← `powerLimit`, `stop` ← `autostopCm`, `blk` ← `blinkers ? 1 : 0`, `led` ← `ledColor`, `bri` ← `brightness`, `vol` ← `volume`, `horn` ← `horn`.
2. `syncActiveProfile()`: `const p = await getActiveProfile(); pendingRadio = send(profileToCfg(p)) ? p.radio : null;` — `cfg` zawsze ze wszystkimi polami, a `pendingRadio` to stacja do sprawdzenia; `null` = nic nie sprawdzamy (także gdy `cfg` nie wyszło, bo nie ma połączenia).
3. Przy pierwszej ramce `tel`, gdy `pendingRadio !== null`: jeśli ta stacja już gra, nie wysyłaj nic, żeby utwór nie zaczął się od nowa. W innym przypadku wyślij `{ t: 'act', a: 'radio', n: pendingRadio }` i zapamiętaj ją w `sentRadio`. Na koniec `pendingRadio = null`, więc kolejne ramki nic nie robią. „Już gra” znaczy: `tel.r === pendingRadio`, a `sentRadio` (ostatnia stacja wysłana w tym połączeniu, zerowana przy zmianie statusu) jest `null` albo taka sama. Samo `tel.r` nie wystarcza, bo telemetria spóźnia się za poleceniami: przy szybkim przełączeniu 1 → 2 → 1 druga zmiana by nie wyszła.
4. `setLed(on)`: zapamiętaj `ledOn = on` i wyślij `{ t: 'act', a: 'led', on }`. Bez połączenia `send` zwraca `false` — nic nie szkodzi, stan pójdzie przy synchronizacji. Na start `ledOn = 0`, bo poza ekranem jazdy i Light & sound taśma ma być zgaszona (sekcja 7). W Sprincie 2 wołają ją przycisk LED i koniec sesji (A) oraz wejście i wyjście z ekranu Light & sound (B).
5. `startSync()` wołana raz obok `startConnection()` (ta sama ochrona przed Fast Refresh): subskrybuje `onStatusChange` — przy każdym przejściu na `online` wywołuje `syncActiveProfile()` i wysyła `act led` z bieżącym `ledOn`; subskrybuje `onTelemetry` dla kroku 3.
6. B wywołuje `syncActiveProfile()` po aktywacji profilu (B5), a w Sprincie 2 także po każdej zmianie aktywnego profilu na ekranach ustawień (autozapis, sekcja 7). Ta sama funkcja wysyła wtedy `cfg` i, gdy trzeba, `act radio`.
7. Dopóki B4 nie jest gotowe, użyj profilu DRIVER z wartościami domyślnymi wpisanego na sztywno.

**Gotowe, gdy:**

- [ ] `cfg` ze wszystkimi polami aktywnego profilu i `act led` z `on: 0` pojawiają się w symulatorze w ciągu 1 s po każdym połączeniu, także po klawiszu `k`
- [ ] radio: klawisz `r` w symulatorze (gra utwór 3), potem `k` → aplikacja wysyła `act radio` z `n: 0` (DRIVER ma radio OFF); po kolejnym `k` (`r` już 0) nic nie wysyła

### A7 — Prototyp ekranu jazdy: multi-touch, 20 Hz, skręt stopniowy, orientacja

**A · zależy od: A3, B3**

**Po co:** sprawdzić teraz najbardziej ryzykowne rzeczy w całej aplikacji — dwa palce naraz, stabilne 20 Hz, płynny skręt proporcjonalny do wychylenia gałki i blokadę orientacji. W Sprincie 2 tylko dobudowujesz funkcje. Wygląd jest tu nieistotny.

1. `src/app/drive.tsx`. W `_layout` dla tej trasy `gestureEnabled: false` — gest „wstecz” nie może przypadkiem zakończyć sesji.
2. Orientacja i wygaszanie ekranu:

   ```ts
   useKeepAwake();
   useFocusEffect(useCallback(() => {
     ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE_RIGHT);
     return () => {
       ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
     };
   }, []));
   ```

3. Model pedałów — tabela z sekcji 4 w jednej czystej funkcji (`src/drive/pedals.ts`):

   ```ts
   export type Pedal = 'FWD' | 'REV' | null;
   const ACC = (100 * DRV_INTERVAL_MS) / ACCEL_0_100_MS;   // ok. 1,25 % na ramkę
   const DEC = (100 * DRV_INTERVAL_MS) / DECEL_100_0_MS;   // ok. 0,83 %
   const BRK = (100 * DRV_INTERVAL_MS) / BRAKE_100_0_MS;   // ok. 1,67 %

   export function nextPower(p: number, pedal: Pedal): number {
     if (pedal === 'FWD') p = p >= 0 ? p + ACC : p + BRK;       // jazda wstecz + FWD = hamowanie
     else if (pedal === 'REV') p = p <= 0 ? p - ACC : p - BRK; // jazda do przodu + REV = hamowanie
     else p = p > 0 ? Math.max(0, p - DEC) : Math.min(0, p + DEC);
     return Math.max(-100, Math.min(100, p));
   }
   ```

4. Skręt — czysta funkcja w `src/drive/steering.ts` (sekcja 4 kontekstu). Strefa martwa daje 0, dalej `s` rośnie liniowo od 0 (bez skoku na skraju strefy martwej) do ±100 na krawędzi drążka:

   ```ts
   // dx — poziome odchylenie palca od środka drążka (pt), radius — zasięg gałki (pt)
   // Strefa martwa to ułamek promienia, więc skaluje się razem z drążkiem.
   export function stickToSteer(dx: number, radius: number): number {
     const deadzone = STICK_DEADZONE * radius;
     const dist = Math.abs(dx);
     if (dist < deadzone) return 0;
     const ratio = Math.min(1, (dist - deadzone) / (radius - deadzone));
     return Math.round(Math.sign(dx) * ratio * 100);
   }
   ```

   GYRO (`tiltToSteer`, z `GYRO_DEADZONE_DEG`, `GYRO_MAX_DEG` i wygładzaniem `GYRO_SMOOTHING`) powstaje w Sprincie 3 w tym samym pliku i na tej samej zasadzie.

5. Pętla 20 Hz — bieżące wartości w `useRef`, żeby pętla startowała raz i zawsze widziała świeże wartości. Każdą ramkę planuje `setTimeout` względem stałego rozkładu (start + n × 50 ms):

   ```ts
   const pedalRef = useRef<Pedal>(null);
   const steerRef = useRef(0);          // −100…100
   const powerRef = useRef(0);

   useEffect(() => {
     let next = Date.now() + DRV_INTERVAL_MS;
     let timer: ReturnType<typeof setTimeout>;

     function tick() {
       powerRef.current = nextPower(powerRef.current, pedalRef.current);
       const g = Math.round(powerRef.current);
       send({ t: 'drv', g, s: steerRef.current, c: 0 });
       setShown({ g, s: steerRef.current });
       next = Math.max(next + DRV_INTERVAL_MS, Date.now());
       timer = setTimeout(tick, next - Date.now());
     }

     timer = setTimeout(tick, DRV_INTERVAL_MS);
     return () => {
       clearTimeout(timer);
       send({ t: 'drv', g: 0, s: 0, c: 0 });   // koniec sesji: nie polegamy tylko na failsafe
     };
   }, []);
   ```

   **Dlaczego nie `setInterval`:** pierwsza wersja miała `setInterval(…, DRV_INTERVAL_MS)`. Na iPhonie 12 Pro przy ruchu drążka symulator pokazywał 16–18 ramek/s (bez dotyku i przy samym FWD ok. 20), także w trybie produkcyjnym (`npx expo start --no-dev --minify`). Ramki nie ginęły, tylko się spóźniały: gdy wątek JavaScript obsługuje zdarzenia dotyku i przerysowanie gałki, tyknięcie wykonuje się później (przerwy ok. 67 ms zamiast 50). Wygląda na to, że `setInterval` liczy następne tyknięcie od faktycznego wykonania poprzedniego, więc spóźnienia się sumują — gdyby trzymał stały rozkład, pojedyncze ramki by się spóźniały, ale średnia zostałaby ok. 20/s, a spadła do ok. 17/s. To wniosek z pomiarów, nie sprawdzony w kodzie React Native. Wersja wyżej liczy czas do zaplanowanej chwili, więc po spóźnionej ramce następna przychodzi szybciej i średnio jest 20/s. `Math.max(…, Date.now())` to bezpiecznik: po dłuższym zacięciu (np. 0,5 s) pętla nie wysyła serii zaległych ramek naraz, tylko jedną od razu i wraca do rytmu. Po zmianie: 19–21 ramek/s i maks. przerwa 70 ms, także przy dwóch palcach.

6. Gesty — drążek i każdy pedał w osobnym `GestureDetector`, dzięki czemu dwa palce działają niezależnie. W `react-native-gesture-handler` 3 gesty tworzymy hookami (`Gesture.Manual()` i podobne są przestarzałe). Hook `useManualGesture` ze zdarzeniami dotyku: przychodzą od razu, osobno dla każdego palca. `runOnJS: true` pozwala wołać zwykłe funkcje i `setState`:

   ```ts
   const stick = useManualGesture({
     runOnJS: true,
     onTouchesDown: (e) => updateStick(e.allTouches[0].x),
     onTouchesMove: (e) => updateStick(e.allTouches[0].x),
     onTouchesUp: (e) => {
       if (e.numberOfTouches === 0) resetStick();   // liczba palców, które zostały na drążku
     },
     onTouchesCancel: () => resetStick(),
   });
   const fwd = useManualGesture({
     runOnJS: true,
     onTouchesDown: () => pressPedal('FWD'),
     onTouchesUp: (e) => {
       if (e.numberOfTouches === 0) releasePedal('FWD');
     },
     onTouchesCancel: () => releasePedal('FWD'),
   });
   // <GestureDetector gesture={stick}><View style={styles.stick}>…</View></GestureDetector>
   ```

   **Dlaczego nie `usePanGesture`:** do wersji 1.36 był tu `usePanGesture` z `minDistance: 0`, `onBegin` i `onFinalize`. Gest `Pan` zaczyna się przy dotknięciu, ale aktywuje dopiero po ruchu palca. W teście A10 i A11 na iPhonie pedał naciśnięty bez ruchu i puszczony, gdy drugi palec trzymał drążek, był dalej wciśnięty, dopóki drugi palec trzymał drążek — `onFinalize` nieaktywnego gestu nie przyszło przy puszczeniu. Drążek miał ten sam gest. Zdarzenia dotyku nie zależą od stanu gestu (plan Sprintu 2, wersja 2.12).

7. `updateStick(x)`: `dx = x - promień` (pozycja palca w widoku drążka minus środek — nie `translationX`), potem `steerRef.current = stickToSteer(dx, promień)`. Gałkę rysuj w pozycji `dx` obciętej do ±promień (nie wychodzi poza obręcz). Ruch w pionie ignorujesz. `resetStick()` ustawia 0 i gałkę na środku.
8. Tylko jeden pedał naraz: `pressPedal` ustawia `pedalRef` tylko, gdy jest `null`; `releasePedal` czyści go tylko, gdy to ten sam pedał.
9. Na ekranie, bez stylowania: kółko drążka z gałką, dwa prostokąty REV i FWD, duży napis z mocą w % i skrętem (liczba −100…100).
10. Wejście przyciskiem DRIVE z Home (B8). Wyjście przyciskiem „‹ WSTECZ” (`router.back()`), bo gest cofania jest wyłączony.
11. Na Sprint 2: przy końcu sesji aplikacja wysyła też `setLed(0)` i wyłącza tempomat, a po wejściu na ekran — stan domyślny (sekcje 3 i 7).

**Gotowe, gdy:**

- [ ] trzymam FWD jednym palcem i ruszam drążkiem drugim — symulator pokazuje jednocześnie rosnące `g` i zmieniające się `s`
- [ ] skręt jest stopniowy: w strefie martwej `s = 0`, małe wychylenie gałki daje małe `s`, krawędź drążka ±100; przy powolnym ruchu gałki `s` zmienia się płynnie, bez skoku za strefą martwą
- [ ] symulator: ok. 20 ramek/s i maks. przerwa poniżej 120 ms, także przy ruszaniu palcami
- [ ] FWD dochodzi do 100 % w ok. 4 s; po puszczeniu moc spada powoli; REV w trakcie jazdy do przodu hamuje, a potem rusza wstecz
- [ ] obrót telefonu o 180° nie zmienia orientacji; po wyjściu ekran wraca do pionu
- [ ] ekran nie wygasa przez 2 min; wyjście z ekranu → symulator dostaje `g=0 s=0`; aplikacja w tle → `FAILSAFE`

**Plan B**, gdyby dwa `GestureDetector` nie działały jednocześnie: jeden `Gesture.Manual()` na całym dolnym pasku ekranu i rozpoznawanie palców po pozycji (`onTouchesDown`, `onTouchesUp`). Rozstrzygnięte w A7: dwa detektory działają jednocześnie, plan B niepotrzebny.

### A8 — Testy jednostkowe (może poczekać)

**A · zależy od: A4, A7**

**Po co:** model pedałów, skręt i wskaźnik łącza to czyste funkcje — łatwo je przetestować, a testy przydadzą się w rozdziale pracy o weryfikacji.

1. `npx expo install jest-expo jest @types/jest -- --save-dev`; w `package.json`: `"test": "jest"` w `scripts` i `"jest": { "preset": "jest-expo" }`. `@types/jest` jest potrzebny, żeby `npx tsc --noEmit` znał `test` i `expect`. Dwie pułapki: `expo install` zapisał paczki w `dependencies` mimo `--save-dev` — przeniesione ręcznie do `devDependencies` (potem `npm install`, żeby poprawić `package-lock.json`); TypeScript 6 nie dołączył sam typów z `@types/jest`, więc w `tsconfig.json` jest `"types": ["jest"]`. Alias `@/` działa w Jest bez `moduleNameMapper` — `jest-expo` czyta ścieżki z `tsconfig.json`.
2. `src/connection/linkQuality.test.ts` — wszystkie przypadki z tabeli w A4. Dodatkowo progi włącznie: RSSI −55 i ping 30 → 4 kreski, dokładnie 0,5 s bez telemetrii → jeszcze 4, dokładnie 1 s → jeszcze 1 (nie 0).
3. `src/drive/pedals.test.ts` — co najmniej: `nextPower(0, 'FWD') > 0`; `nextPower(0, 'REV') < 0`; `nextPower(100, 'FWD') === 100`; `nextPower(0.5, null) === 0` (zwalnianie nie przechodzi przez zero); hamowanie szybsze niż zwalnianie: `50 - nextPower(50, 'REV') > 50 - nextPower(50, null)`. Dodatkowo: to samo dla jazdy wstecz (−100, −0,5); REV w trakcie jazdy do przodu hamuje, a potem rusza wstecz; czasy 0 → 100 (FWD), 100 → 0 (bez pedału) i hamowanie 100 → 0 (REV) zgodne z `ACCEL_0_100_MS`, `DECEL_100_0_MS` i `BRAKE_100_0_MS` z tolerancją ±1 ramka — przez zaokrąglenia liczb z przecinkiem zwalnianie trwa 121 ramek, a nie 120, a hamowanie kończy się na −0,00…, a nie dokładnie na 0.
4. `src/drive/steering.test.ts` — co najmniej (dla `radius = 100`, czyli strefa martwa 15): `stickToSteer(0, 100) === 0`; `stickToSteer(14, 100) === 0` (strefa martwa); `stickToSteer(15, 100) === 0` (brak skoku na skraju strefy martwej); `stickToSteer(100, 100) === 100`; `stickToSteer(-100, 100) === -100`; `stickToSteer(150, 100) === 100` (obcięcie); `stickToSteer(57.5, 100) === 50` (połowa zakresu). Dodatkowo symetria w lewo: −14 → 0, −57,5 → −50. Bez przypadku −15: funkcja zwraca tam `-0`, a `toBe(0)` w Jest odróżnia `-0` od `0` (do auta i tak idzie `0`, bo `JSON.stringify` zapisuje `-0` jako `0`).
5. `npm test` przed każdym PR, który zmienia te pliki.

**Gotowe, gdy:**

- [ ] `npm test` przechodzi

## Sprint 1 — zadania Osoby B (wygląd, profile, ustawienia)

### B1 — Czcionki i test kursywy

**B · zależy od: W1**

**Po co:** makiety stoją na dwóch czcionkach, a sekcja 11 każe na samym początku sprawdzić, czy iOS pochyli Saira Condensed (nie ma ona wersji kursywnej).

1. Ładowanie czcionek w `src/app/_layout.tsx`:

   ```tsx
   import { useFonts, SairaCondensed_700Bold } from '@expo-google-fonts/saira-condensed';
   import { JetBrainsMono_500Medium, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
   import * as SplashScreen from 'expo-splash-screen';

   SplashScreen.preventAutoHideAsync();

   export default function RootLayout() {
     const [loaded] = useFonts({
       SairaCondensed_700Bold, JetBrainsMono_500Medium, JetBrainsMono_700Bold,
     });
     useEffect(() => { if (loaded) SplashScreen.hideAsync(); }, [loaded]);
     if (!loaded) return null;
     return /* providery + <Stack /> (B3) */;
   }
   ```

2. Test na iPhonie: dwa napisy WEBCAR w rozmiarze 34 — z `fontStyle: 'italic'` i bez. Zróbcie zrzut ekranu.
3. Jeśli oba są proste: pochylenie przez `transform: [{ skewX: '-10deg' }]` plus `paddingRight: 4`, żeby koniec napisu nie był ucięty.
4. `src/components/Typography.tsx`:
   - `Heading` — Saira, wielkie litery, rozmiary z makiet, m.in.: 88 (Home), 44 (DRIVE), 34 (tytuły), 32 (okna), 28 (przyciski), 26 (wartości w kafelkach), 24, 20. Decyzja o kursywie zapada tylko tutaj.
   - `Label` — JetBrains Mono 700, 12–13, `letterSpacing` ok. 2, wielkie litery, kolor `muted`.
   - `Mono` — JetBrains Mono 500 (dane, liczby).

**Gotowe, gdy:**

- [ ] w PR jest zrzut: nagłówek pochylony jak na makietach
- [ ] decyzja (kursywa czy `skewX`) zapisana w README
- [ ] `fontFamily` nie występuje nigdzie poza `Typography.tsx` i `theme.ts`

### B2 — Motyw z makiet (theme.ts)

**B · zależy od: W1**

**Po co:** wszystkie kolory, czcionki i odstępy w jednym pliku. Wartości poniżej pochodzą z aktualnego kodu makiet (`context/WebCar_-_all_screens.html`); sprawdźcie je w Chrome (DevTools → Inspect) przy pierwszych ekranach.

```ts
export const colors = {
  background: '#000000',    // tło ekranów
  surface: '#0d0e10',       // kafelki, karty, popupy
  surface2: '#111214',
  surfaceLow: '#0b0c0e',    // wiersze list (HORN), nieaktywny CRUISE
  border: '#34363a',        // ramki przycisków (menu, CANCEL)
  borderSoft: '#2c2e32',    // lewa krawędź kafelków
  segmentOff: '#2a2c30',    // zgaszone segmenty suwaków
  text: '#f2f3f4',          // nagłówki i wartości
  text2: '#e8e9ea',
  muted: '#b9bbbe',         // etykiety (DRIVER, VOLUME)
  muted2: '#9a9da2',        // HELLO KAROL
  muted3: '#8e9095',        // numery na listach (01 BEEP)
  disabled: '#3a3c40',      // zgaszone kreski i elementy
  disabledBackground: '#1a1b1e', // tło nieaktywnego DRIVE (08A)
  dim: '#4b4e52',           // napis i strzałki nieaktywnego DRIVE, ramki na ekranie jazdy
  onAccent: '#111214',      // napis na żółtym przycisku
  accent: '#F0B429',        // żółty: DRIVE, CREATE, zaznaczenie
  accentDim: '#3a2f18',
  accentTint: 'rgba(240,180,41,0.1)', // tło bieżącej pozycji menu
  danger: '#FF4438',        // E-STOP, DELETE, błędy
  dangerDim: '#2a100e',
  info: '#2FC6DE',          // AUTO-STOP, znaczniki w statystykach
};
export const underglowColors = ['#639922', '#2FC6DE', '#F0B429', '#FF4438',
  '#C0308A', '#7A3CE8', '#F2F3F4'];
export const fonts = { heading: 'SairaCondensed_700Bold', mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold' };
export const space = { xs: 4, s: 8, m: 14, l: 22, xl: 30 };   // 22 = boczny margines
export const overlay = 'rgba(0,0,0,0.72)';                    // tło pod popupami
```

Lista nie obejmuje rzadkich odcieni z makiet (np. `#7d8085` — MIN/MAX w statystykach, `#6d7075` — obręcz drążka). Dopisujcie je do `colors` przy ekranie, który ich używa. Nieaktywny CREATE w makiecie 11 ma minimalnie inne odcienie niż DRIVE w 08A — wystarczy jeden styl „disabled”.

**Skalowanie:** makiety pionowe mają szerokość roboczo 372 pt, iPhone 12–14 — 390 pt. W pionie przenosicie wymiary prawie 1:1 i trzymacie margines 22. Ekran poziomy trzeba skalować (sekcja 11) — to zadanie A w Sprincie 2.

**Gotowe, gdy:**

- [ ] w ekranach i komponentach nie ma kolorów hex — tylko `colors.*`
- [ ] `underglowColors` zgadza się z listą uzgodnioną w W2

### B3 — Nawigacja i ekrany-zaślepki

**B · zależy od: W1**

**Po co:** cała mapa ekranów istnieje od pierwszego tygodnia, więc każde może pracować na swoim ekranie bez czekania.

1. `src/app/_layout.tsx`: `GestureHandlerRootView` (styl `flex: 1`) → providery (później `ConnectionProvider` i `ProfileProvider`) → `<Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />`.
2. Pliki tras jak w strukturze projektu: `index`, `menu`, `drive`, `profiles`, `drive-settings`, `light-sound`, `radio`, `telemetry`, `dev`. Każda zaślepka: tytuł ekranu i napis TODO.
3. Opcje tras: `menu` z `presentation: 'transparentModal'` i `animation: 'fade'`; `drive` z `gestureEnabled: false`.
4. Orientacja: w `_layout` przy starcie `ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)`.
5. Stos ekranów ma być płytki: z menu zawsze Home → wybrany ekran (np. `router.dismissAll()` i `router.push('/radio')`; sprawdźcie w dokumentacji expo-router, która funkcja robi to w waszej wersji).
6. Jasny pasek stanu: `<StatusBar style="light" />` z `expo-status-bar`.

**Gotowe, gdy:**

- [ ] z Home przez menu wchodzę na każdy ekran; po 10 przejściach gest „wstecz” wraca od razu do Home
- [ ] aplikacja jest zawsze w pionie, poza ekranem jazdy (A7)

### B4 — Baza SQLite i repozytorium profili

**B · zależy od: W1**

**Po co:** profile i historia sesji żyją w SQLite (sekcja 7). Schemat obu tabel ustalacie teraz, żeby w Sprincie 3 A tylko zapisywał sesje.

1. `src/db/db.ts` — jedna baza dla całej aplikacji, dostępna także spoza komponentów (A6 jej potrzebuje). Bazę otwieramy tylko przez `getDb()`: tam włączamy klucze obce (`PRAGMA foreign_keys = ON` — SQLite domyślnie je ignoruje, a ustawienie nie zapisuje się w pliku, więc trzeba je włączać po każdym otwarciu) i uruchamiamy migrację:

   ```ts
   import * as SQLite from 'expo-sqlite';

   let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

   export function getDb() {
     if (!dbPromise) {
       dbPromise = SQLite.openDatabaseAsync('webcar.db').then(async (db) => {
         await db.execAsync('PRAGMA foreign_keys = ON');
         await migrate(db);
         return db;
       });
     }
     return dbPromise;
   }

   async function migrate(db: SQLite.SQLiteDatabase) {
     const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
     if ((row?.user_version ?? 0) >= 1) return;
     await db.execAsync(SCHEMA_V1);
     await seedDefaultProfile(db);
     await db.execAsync('PRAGMA user_version = 1');
   }
   ```

2. Schemat `SCHEMA_V1` — wartości `DEFAULT` to wartości domyślne z sekcji 7:

   ```sql
   CREATE TABLE profiles (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL UNIQUE COLLATE NOCASE,     -- 1–12 znaków, unikalna (bez wielkości liter)
     steering TEXT NOT NULL DEFAULT 'STICK',       -- 'STICK' | 'GYRO'
     camera INTEGER NOT NULL DEFAULT 1,            -- 0/1
     blinkers INTEGER NOT NULL DEFAULT 1,          -- 0/1 → cfg.blk
     power_limit INTEGER NOT NULL DEFAULT 30,      -- 0–100 % → cfg.limit
     autostop_cm INTEGER NOT NULL DEFAULT 30,      -- 0–100 cm → cfg.stop
     led_color TEXT NOT NULL DEFAULT '#639922',    -- 1 z 7 kolorów → cfg.led
     brightness INTEGER NOT NULL DEFAULT 50,       -- 0–100 % → cfg.bri
     horn INTEGER NOT NULL DEFAULT 1,              -- 1–6 → cfg.horn
     volume INTEGER NOT NULL DEFAULT 15,           -- 0–30 → cfg.vol
     radio INTEGER NOT NULL DEFAULT 0              -- 0 = OFF, 1–5 → act radio
   );
   CREATE TABLE app_state (                       -- zawsze dokładnie jeden wiersz
     id INTEGER PRIMARY KEY CHECK (id = 1),
     active_profile_id INTEGER NOT NULL REFERENCES profiles(id)   -- baza nie pozwoli wskazać nieistniejącego profilu ani usunąć aktywnego
   );
   CREATE TABLE sessions (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     started_at TEXT NOT NULL,           -- ISO; czas nadaje aplikacja (auto nie ma zegara)
     driver_name TEXT NOT NULL,          -- tekst, nie id: sesja zostaje po usunięciu profilu
     duration_s INTEGER NOT NULL,
     closest_front_cm INTEGER, closest_rear_cm INTEGER,   -- NULL = brak pomiaru
     power_min REAL, power_avg REAL, power_max REAL,
     ping_min REAL, ping_avg REAL, ping_max REAL,
     jitter_min REAL, jitter_avg REAL, jitter_max REAL,
     rssi_min REAL, rssi_avg REAL, rssi_max REAL,
     temp_min REAL, temp_avg REAL, temp_max REAL
   );
   ```

3. Profil startowy (`seedDefaultProfile`, sekcja 7): przy pustej bazie jeden profil `DRIVER` z wartościami domyślnymi, ustawiony jako aktywny. Dzięki `DEFAULT` w schemacie wystarczy podać samą nazwę:

   ```ts
   async function seedDefaultProfile(db: SQLite.SQLiteDatabase) {
     const r = await db.runAsync("INSERT INTO profiles (name) VALUES ('DRIVER')");
     await db.runAsync('INSERT INTO app_state (id, active_profile_id) VALUES (1, ?)',
       r.lastInsertRowId);
   }
   ```

4. `src/db/profiles.ts`:
   - `getProfiles()` — aktywny pierwszy, potem alfabetycznie; `getProfile(id)`;
   - `getActiveProfile()` (id z `app_state`); `setActiveProfile(id)`;
   - `createProfile(name)` → nowe id z polami domyślnymi; `renameProfile(id, name)` — edycja profilu zmienia tylko nazwę (sekcja 7);
   - `updateProfile(id, changes)` — dla ekranów ustawień w Sprincie 2 (autozapis);
   - `deleteProfile(id)` — rzuca błąd dla aktywnego profilu, więc zawsze zostaje co najmniej jeden;
   - `normalizeName(raw)` = `raw.trim().toUpperCase()`; `isNameValid(name, profiles, excludeId?)` — 1–12 znaków po normalizacji i brak duplikatu bez względu na wielkość liter (sekcja 7);
   - mapowanie pól z bazy (`power_limit`) na typ `Profile` (`powerLimit`); `camera` i `blinkers` z 0/1 na `boolean`;
   - parametry zawsze przez `?` (`db.runAsync('UPDATE profiles SET name = ? WHERE id = ?', name, id)`), nigdy przez sklejanie tekstu — nazwę wpisuje użytkownik.
5. `resetDb()` do celów deweloperskich: usuwa tabele, ustawia `PRAGMA user_version = 0` i migruje od nowa (przycisk w B9).

**Gotowe, gdy:**

- [ ] przy pierwszym starcie jest 1 profil DRIVER (STICK, 30 %, radio OFF) i jest aktywny; po zamknięciu i ponownym otwarciu aplikacji dane zostają
- [ ] ręczny test: utworzenie „TEST”, zmiana nazwy, usunięcie działają; `isNameValid('driver', …)` zwraca `false`; usunięcie aktywnego rzuca błąd
- [ ] A używa `getActiveProfile()` w A6

### B5 — ProfileProvider i useProfiles

**B · zależy od: B4**

1. `src/state/ProfileContext.tsx`: przy starcie ładuje `profiles` i `activeProfile`.
2. Akcje `activate(id)`, `create(name)`, `rename(id, name)`, `remove(id)`, `update(id, changes)` — każda woła repozytorium, a potem `reload()`.
3. W `activate` po zapisie wywołaj `syncActiveProfile()` z A6 (sekcja 7: po aktywacji ustawienia i stacja radia od razu idą do auta). Do czasu A6 — komentarz TODO.
4. W `update`: gdy zmieniasz aktywny profil, po zapisie też `syncActiveProfile()`. Z tego korzystają w Sprincie 2 ekrany Drive settings, Light & sound i Radio — autozapis bez SAVE (sekcja 7).
5. Provider w `src/app/_layout.tsx`.

**Gotowe, gdy:**

- [ ] Home czyta `activeProfile` z `useProfiles()`
- [ ] zmiana aktywnego profilu (np. z ekranu `/dev`) odświeża Home bez restartu

### B6 — Komponenty bazowe

**B · zależy od: B1, B2**

**Po co:** te same elementy powtarzają się na 25 stanach makiet. Zrobione raz — w Sprincie 2 ekrany składa się z gotowych klocków.

| Komponent | Wygląd z makiet | Gdzie |
|---|---|---|
| `ScreenHeader({ title })` | żółta kreska 6×46 pochylona o −12°; nad tytułem „WEBCAR” (Label, accent); tytuł Heading 34; po prawej `MenuButton` przy górnej krawędzi wiersza (w tym samym miejscu co na Home); padding `insets.top` + 30 / 22 / 22 — ekran stawia go na samej górze, bez `SafeAreaView` od góry | 10, 13, 14, 15, 17, 18 |
| `MenuButton()` | kwadrat 48×48, ramka 1,5 `border`, trzy paski 20×3 `text2` co 5; sam otwiera menu z bieżącą ścieżką | wszystkie ekrany pionowe |
| `PrimaryButton({ label, onPress, disabled, size, icon })` | tło accent, napis Heading 44 (DRIVE) albo 28 (pozostałe) w kolorze `onAccent`, po prawej dwie strzałki » (TEST HORN: ikona głośnika), ścięty prawy dolny róg 18 (DRIVE) albo 14; wyłączony: tło `disabledBackground`, napis i strzałki `dim` (08A) | DRIVE, CREATE i SAVE (okna profilu), USE THIS PROFILE, TEST HORN, CLEAR HISTORY, START DRIVING, BACK TO DRIVING |
| `Button({ label, variant })` | wysokość 52, napis Heading 24; `outline`: ramka 1,5 `border`, napis `text2`; `danger`: tło danger, napis prawie czarny, ścięty róg 10 (CLOSE w 19 też ma ścięty róg) | outline: CANCEL, QUIT, CLOSE; danger: DELETE, CLEAR, RETRY |
| `InfoTile({ label, children })` | tło surface, lewa krawędź 4 `borderSoft`, Label 12, wartość Heading 26 | Home (4 kafelki) |
| `SignalBars({ level, color, size, offColor, scale })` | 4 paski pochylone o −14°, odstęp 3; Home: szerokość 5, wysokości 9/14/19/24; ekran jazdy: szerokość 6, wysokości 10/16/22/28; `scale` (domyślnie 1) mnoży wymiary i odstęp — ekran jazdy podaje swoją skalę (A10); zgaszone w kolorze `disabled`, w 06 (CONNECTION LOST) czerwonawe `#4a3432` | Home, ekran jazdy |
| `Dialog({ visible, title, marker, children })` | pod spodem `overlay`; panel surface z lewym czerwonym paskiem 3; tytuł Heading 32 (na ekranie jazdy 34); kwadracik 13×13 przed tytułem tylko przy błędach połączenia (06, 19) | 06, 11B, 16, 19 |

**Wskazówki:**

- React Native nie ma `clip-path`. Ścięty róg zróbcie małym kwadratem w kolorze tła obróconym o 45° w rogu albo trójkątem z `react-native-svg`.
- `Dialog` na bazie `Modal` z `transparent` i `animationType="none"` (do wersji 1.39 `fade` — zmienione przez błąd iOS, kontekst, „Pułapki iOS”). Dodajcie `supportedOrientations={['portrait', 'landscape']}` — bez tego CONNECTION LOST na poziomym ekranie jazdy może się zachować źle.
- Okno formularza z makiet 11 i 11A (czarne tło, ramka 1,5, żółta pochylona kreska, ✕, ścięty róg 18) wygląda inaczej niż `Dialog` — powstaje w Sprincie 2 razem z ekranem profili.
- Na Sprint 2 zostają: suwak segmentowy, przełącznik OFF/ON i STICK/GYRO, wiersz listy, próbnik kolorów, kafelek statystyki, okno formularza.

**Gotowe, gdy:**

- [ ] każdy komponent jest pokazany obok zrzutu z makiety (w PR albo na `/dev`)
- [ ] komponenty używają tylko `theme.ts` i `Typography`
- [ ] `Dialog` otwiera się i zamyka płynnie, tło jest przyciemnione

### B7 — Ekran Menu (09)

**B · zależy od: B3, B6**

1. `src/app/menu.tsx` jak makieta 09: po lewej przyciemniony pasek poprzedniego ekranu (dotknięcie zamyka menu), po prawej panel z kreską, napisem WEBCAR i przyciskiem ✕. Pod spodem 6 pozycji: HOME, DRIVE SETTINGS, DRIVER PROFILES, RADIO, LIGHT & SOUND, TELEMETRY.
2. Bieżący ekran wyróżniony: tło `accentTint`, napis i lewy pasek accent. Menu dostaje go w parametrze: `router.push({ pathname: '/menu', params: { from: '/radio' } })`.
3. Wyeksportuj listę pozycji jako `MENU_ITEMS` — A użyje jej w Sprincie 2 w menu na ekranie jazdy (07).

**Gotowe, gdy:**

- [ ] każda z 6 pozycji prowadzi na właściwy ekran; ✕ i dotknięcie tła zamykają menu
- [ ] bieżący ekran jest wyróżniony

### B8 — Ekran Home (08, 08A)

**B · zależy od: B5, B6, A5**

1. Układ wg makiety 08, od góry: „HELLO ” + nazwa aktywnego profilu (Label 16, `muted2`; po pierwszym starcie HELLO DRIVER) i `MenuButton`; kreska 8×74 i „WEBCAR” (Heading 88 — może wychodzić za prawą krawędź, tak jest na makiecie); miejsce 250 na rysunek auta (na razie puste; bez tła i ściętego rogu — auto stoi bezpośrednio na tle ekranu, zmiana względem makiety 08); siatka 2×2 kafelków; DRIVE na dole.
2. Kafelki: DRIVER = `activeProfile.name`; CONNECTION = `SignalBars` i ONLINE albo czerwony ✕ i OFFLINE (08A); STEERING = STICK/GYRO; POWER LIMIT = `powerLimit` % w kolorze accent.
3. DRIVE jest `disabled`, gdy `status !== 'online'`; naciśnięcie → `router.push('/drive')`.
4. Do czasu A5 użyj tymczasowo `{ status: 'offline', bars: 0 }`.
5. Górny margines z `useSafeAreaInsets()` — makiety nie uwzględniają paska stanu ani Dynamic Island.

**Gotowe, gdy:**

- [ ] wygląd zgodny z 08 i 08A (zrzuty w PR; do porównania z makietą — profile z makiet z B9)
- [ ] symulator włączony / wyłączony → ONLINE / OFFLINE w ciągu ok. 2 s; DRIVE nieaktywny przy OFFLINE
- [ ] żaden napis nie wchodzi pod pasek stanu ani Dynamic Island

### B9 — Ekran /dev: katalog komponentów (może poczekać)

**B · zależy od: B6**

1. `src/app/dev.tsx`: wszystkie komponenty z B6 w każdym stanie — np. `PrimaryButton` aktywny i wyłączony, `SignalBars` od 0 do 4 w obu rozmiarach, `Dialog` z kwadracikiem i bez.
2. Przyciski deweloperskie: „Reset bazy” (`resetDb()`), „Aktywuj następny profil” oraz „Profile z makiet” — dodaje profile z makiet i aktywuje KAROL, żeby ekrany dało się porównywać z makietami 1:1:

   | Profil | Kolor | Limit mocy | Pozostałe pola |
   |---|---|---|---|
   | KAROL | `#639922` | 45 % | STICK, kamera ON, kierunkowskazy ON, auto-stop 20 cm, jasność 60 %, klakson 3, głośność 22, radio 1 |
   | MAJA | `#C0308A` | domyślny | domyślne |
   | DEMO / EXPO | `#2FC6DE` | 25 % | domyślne |
   | BENCH | `#F2F3F4` | 100 % | domyślne |

3. Wejście: długie przytrzymanie napisu WEBCAR na Home, tylko gdy `__DEV__`.

**Gotowe, gdy:**

- [ ] ekran pokazuje wszystkie komponenty, a reset bazy przywraca jeden profil DRIVER
- [ ] „Profile z makiet” daje Home jak na makiecie 08 (KAROL, STICK, 45 %)

### B10 — Rysunek auta na Home (może poczekać)

**A (moduł B, uzgodnione z Jagodą) · zależy od: B8**

1. Grafiki w `assets/images/`: `car.png` (309×118), `car@2x.png` (618×236), `car@3x.png` (927×354) — PNG z przezroczystym tłem, przycięte do samego auta (pusty margines wokół zmniejszałby auto), bo auto stoi bezpośrednio na tle ekranu (bez szarego kafelka z makiety 08). React Native sam wybiera wersję `@2x` / `@3x` według ekranu.
2. Home: `View` z miejscem na auto (`flex: 1`, `maxHeight: 250`, marginesy jak kafelki), w nim wyśrodkowany w poziomie `Image` z `require('@/assets/images/car.png')`: `width: '80%'` (na pełnej szerokości auto było za duże), `aspectRatio` z proporcji pliku, `flexShrink: 1` (na niskim ekranie auto się zmniejsza zamiast wjechać na kafelki), `resizeMode="contain"`. Bez opakowania obrazek dostaje szerokość z pliku (309) i stoi przy lewej krawędzi zamiast na środku.
3. Odstęp pod autem (do kafelków) jest połową odstępu nad nim — auto bliżej kafelków: `marginTop: 36` (2 × 18 nad kafelkami) i dwa puste `View` dzielące wolne miejsce 2:1 nad i pod autem, więc proporcja zgadza się na każdej wysokości ekranu.
4. WEBCAR bliżej górnego wiersza: `paddingTop` w `logoRow` 16 zamiast 34 z makiety 08.

**Gotowe, gdy:**

- [ ] auto widać na Home w całości, bez obcięcia i rozciągnięcia, bez tła wokół
- [ ] kafelki i DRIVE zostają na swoim miejscu
- [ ] zrzut ekranu w PR

## Czego potrzebujecie od Wojtasa i Wojtka i kiedy

Aplikacja do końca Sprintu 1 nie potrzebuje auta, ale od Sprintu 2 każda funkcja musi być sprawdzona na prawdziwym ESP32. Wiersze są w kolejności, w jakiej aplikacja ich potrzebuje.

| Sprint | Co firmware ma umieć | Do czego w aplikacji |
|---|---|---|
| 1 | protokół v1 zamrożony (W2), w tym skręt `s` −100…100 | symulator, typy, cała dalsza praca |
| 2 | ESP32 w hotspocie ze stałym IP `172.20.10.13`, `WiFi.setSleep(false)`, serwer `/ws`: `hello`, `tel` (mogą być sztuczne wartości), `pong` | test W3, Home ONLINE/OFFLINE na prawdziwym aucie |
| 2 | `drv`: PWM ESC i serwa — serwo proporcjonalnie do `s` (`1500 + s × 2,5` µs, obcięte do 1250…1750); failsafe po ok. 1 s (moc 0 i koła prosto, a gdy ostatnie `g` ≠ 0 — także E-STOP; protokół v1.1) | pierwsza jazda z aplikacji, koła w powietrzu |
| 2 | E-STOP z zatrzaskiem i `es` w telemetrii; `act led`, zamykanie połączenia po 1 s bez wiadomości i gaszenie taśmy po zamknięciu połączenia; `cfg`: `limit`, `blk`; kierunkowskazy (włączenie przy \|s\| ≥ ok. 30, wyłączenie poniżej ok. 20) i światła automatyczne | pełny ekran jazdy (Sprint 2); E-STOP, `es` i `limit` już przy pierwszej jeździe (W5) |
| 2 | DFPlayer: `act horn` (dźwięk z `cfg.horn`), `act radio`, `r` w telemetrii, klakson w trybie advert; `cfg`: `vol`, `horn`, `led`, `bri`; zapis ustawień do NVS z opóźnieniem | klakson na ekranie jazdy, ekrany Light & sound i Radio (Sprint 2) |
| 3 | kamera Xiao: CameraWebServer, stały IP `172.20.10.14`, `/stream` na porcie 81 | podgląd wideo, CAMERA OFF i CAMERA CONNECTION LOST (Sprint 3) |
| 3 | czujniki ToF (`d1`, `d2`), auto-stop przy `c` = 1 i flaga `as`, pikanie przy cofaniu | tempomat z auto-stopem, statystyki sesji (Sprint 3) |

Kamera jest niezależna od głównego ESP32, więc jeśli Wojtas albo Wojtek ma wolną chwilę, warto ją uruchomić wcześniej — od razu z testem z sekcji 12 (pkt 8): czy WebView zgłasza błąd, gdy strumień zerwie się w trakcie. Symulator z A2 mogą traktować jako wzorzec zachowania serwera.

## Ryzyka i co ciąć, gdy zabraknie czasu

Największe ryzyko to opóźniony firmware — dlatego symulator jest w pierwszym tygodniu, a jazda z aplikacji na aucie ma twardy termin: koniec Sprintu 2.

| Ryzyko | Skutek | Co robicie |
|---|---|---|
| Firmware się spóźnia | integracja dopiero w Sprincie 3, błędy wychodzą na końcu | symulator (A2); test W3 jak najwcześniej; jeśli pod koniec Sprintu 2 auto nie jedzie z aplikacji — rozmowa całego zespołu o priorytetach |
| Dwa palce naraz nie działają | ekran jazdy bezużyteczny | rozstrzygnięte w A7: dwa `GestureDetector` działają jednocześnie, plan B niepotrzebny |
| Serwo drga przy skręcie stopniowym (szum gestu albo akcelerometru) | koła „pływają”, auto jedzie nierówno | strefy martwe i wygładzanie GYRO w `config.ts` (sekcja 12); sprawdzić na prawdziwym serwie przy W3 albo przy pierwszej jeździe (Sprint 2) |
| iOS nie pochyla Saira Condensed | napisy proste, inne niż makiety | test w B1 w pierwszych dniach; obejście `skewX` w jednym komponencie |
| Adresy hotspotu inne niż `172.20.10.x` | aplikacja nie znajdzie auta | test W3; zmiana to jedna stała w firmware i jedna w `config.ts` |
| WebView nie zgłasza zerwania strumienia kamery | CAMERA CONNECTION LOST (05A) się nie pokaże, obraz tylko zamarznie | sprawdzić przy uruchomieniu kamery; obejście z sekcji 12: co 3 s odpytywać `http://172.20.10.14/status` |
| Expo wyda nowe SDK, a Expo Go na iPhonie się zaktualizuje | projekt przestaje się otwierać w Expo Go | aktualizacja projektu (`npx expo install expo@latest`, potem `npx expo install --fix`) — zarezerwujcie na to 2 h, gdyby się zdarzyło |
| Sprint 1 za duży | niedokończone fundamenty | zadania A i B ze Sprintu 1 gotowe, nie ma czego przesuwać; W3 przeniesione do Sprintu 2 (czekamy na płytkę główną) |

Jeśli w Sprincie 3 zabraknie czasu na całą aplikację: wymagania z sekcji 10 (sterowanie, wideo, telemetria, profile, historia sesji, dźwięk i światło) są nienaruszalne. Pierwszymi kandydatami do uproszczenia są tryb GYRO i dopracowanie animacji.

## Zmiany w tej wersji

### 1.41 (2 I) — Sprint 3 rozpisany

- **Odsyłacze do planu Sprintu 3** (`context/plan_sprintu_3.md`): tabela plików w repo, harmonogram, tablica i etykieta `sprint-3`.
- **W3 przeniesione do Sprintu 3:** tabela zadań, opis W3 i harmonogram (wiersz „Razem”, razem z W5 i W6).
- **Zgodność z kontekstem v2.73:** sekcje 0, 1, 4, 6, 8 i 9 (protokół v1.1 potwierdzony).

### 1.40 (1 I) — poprawki po przeglądzie kodu i dokumentacji

- **W skrócie:** uwaga, że liczby i kod w opisach zadań to zapis ze Sprintu 1, i gdzie są aktualne.
- **A2:** failsafe symulatora zeruje też `c`, nowe połączenie zaczyna ze zgaszonym podświetleniem; wariant polecenia `wscat` dla Windows PowerShell.
- **A3, krok 7:** status sprawdzany od razu po zamknięciu gniazda.
- **A6, kroki 2 i 3:** stacja radia porównywana też z ostatnią wysłaną (`sentRadio`), bo samo `r` z telemetrii się spóźnia i szybka zmiana stacji mogła przepaść.
- **B6:** `Dialog` bez animacji.
- **Tabela dla firmware:** E-STOP, `es` i `limit` potrzebne już w W5.
- **Zgodność z kontekstem v2.72:** sekcje 3, 4, 6, 7, 8, 9, 11 i 12.

### 1.39 (1 I) — porzucanie martwego połączenia po 3 s

- **A3, nowy krok 12** (i dopiski w krokach 1, 3 i 11, nowe kryterium z klawiszem `p`): po 3 s bez telemetrii albo bez odpowiedzi na próbę połączenia aplikacja sama porzuca gniazdo i łączy się od nowa. Powód: po nagłym zaniku zasilania auta `onclose` może przyjść bardzo późno, więc aplikacja pokazywała OFFLINE, ale nie łączyła się ponownie.
- **A1:** nowa stała `TEL_DEAD_MS = 3000`, jak w kodzie.
- **W3, krok 5 i nowe kryterium:** oprócz resetu przyciskiem także odcięcie zasilania ESP32 — symulator tego nie odtworzy.
- **Tabela plików:** makiety to teraz `context/WebCar_makiety.pdf` (nowa nazwa pliku od kontekstu v2.69).
- **Zgodność z kontekstem v2.70:** sekcje 3, 8 i 12.

### 1.38 (20 XII) — makiety w PDF

- **Tabela plików:** makiety to teraz `context/WebCar.pdf` zamiast `context/WebCar_-_all_screens.html` (kontekst v2.63, sekcja 11). Starsze wpisy w tej liście zmian i opisy zadań Sprintu 1 zostają ze starą ścieżką.

### 1.37 (15 XII) — gesty drążka i pedałów na `useManualGesture`

- **A7, punkt 6:** przykład z `useManualGesture` i zdarzeniami dotyku zamiast `usePanGesture`, jak w kodzie od poprawek po teście A10 i A11 (plan Sprintu 2, 2.12). Powód w punkcie 6: pedał puszczony, gdy drugi palec trzymał drążek, był dalej wciśnięty. Kryteria A7 bez zmian.
- **Zgodność z kontekstem v2.58:** sekcja 8 — „Pułapki iOS” (gest „trzymaj” przy kilku palcach).

### 1.36 (14 XII) — protokół v1.1: utrata łącza po 1 s

- **Tabela dla firmware (wiersze „2”):** failsafe po ok. 1 s zamiast 300 ms, a gdy ostatnia ramka `drv` miała `g` ≠ 0 — także E-STOP; zamykanie połączenia po 1 s ciszy zamiast 2 s.
- **A1:** `PING_INTERVAL_MS = 250`, `TEL_LOST_MS = 1000`, jak w kodzie. **A2:** failsafe i zamykanie połączenia w symulatorze po 1 s, progi sprawdzane co 10 ms, test bez aplikacji z `wscat -x`. **A3, A4, A8:** liczby w krokach i kryteriach z pingiem co 0,25 s i progiem 1 s. Scenariusz demo i W2 bez zmian — to zapis tego, co już się odbyło.
- **Zgodność z kontekstem v2.56:** sekcje 3, 4, 6, 7, 8, 9 i 12 (protokół v1.1).

### 1.35 (13 XII) — strefa martwa drążka i `SignalBars` jak w kodzie

- **A1, A7, A8:** `STICK_DEADZONE = 0.15` (ułamek promienia drążka) zamiast `STICK_DEADZONE_PT = 15`, jak w kodzie od poprawki A10 (plan Sprintu 2, 2.8). Dla promienia 100 strefa martwa to dalej 15, więc przypadki testowe z A8 się nie zmieniają.
- **Tabela B6, `SignalBars`:** nowy prop `scale` (domyślnie 1) mnoży wymiary i odstęp; ekran jazdy podaje swoją skalę (A10).
- **Kontrakt B4:** `isNameValid` normalizuje też nazwy istniejących profili, więc wynik nie zależy od tego, jak nazwa trafiła do bazy. Opis kontraktu bez zmian.
- **Zgodność z kontekstem v2.55:** sekcja 12 — strefa martwa drążka ok. 15 % promienia; sekcja 8 (B6) — `scale` w opisie `SignalBars`.

### 1.34 (12 XII) — elementy ekranu jazdy w `src/components/drive/`

- **Struktura projektu:** `src/components/drive/` z elementami ekranu jazdy (A10) należy do A; reszta `src/components/` dalej do B. To samo w `README.md`.
- **Kontekst v2.52:** A10 w sekcji 8, opis wskaźnika POWER w sekcji 11.

### 1.33 (12 XII) — nazwy profili wielkimi literami

- **Kontrakt B4:** `normalizeName` obcina spacje i zamienia litery na wielkie, więc nazwy trafiają do bazy wielkimi literami; `isNameValid` porównuje nazwy po normalizacji, bez osobnego `toLowerCase`.
- **Kontekst v2.51:** reguły nazwy w sekcji 7.

### 1.32 (11 XII) — Sprint 2 rozpisany

- **W4 gotowe:** zadania Sprintu 2 są na tablicy „WebCar — Sprint 2” z właścicielami, issue #8 zamknięte.
- **Kontrakt:** komentarz przy `useConnection()` wymienia też `onTelemetry` wśród funkcji, które B importuje wprost z `connection.ts` (zamiast zadania A9, skreślonego w planie Sprintu 2 w wersji 2.1). To samo w tabeli modułów i w zdaniu „B korzysta z łączności przez…”.
- **Tablica:** osobna na każdy sprint, kolumny Todo / In Progress / Done, etykiety `sprint-1` / `sprint-2` (zasady pracy).
- **Odsyłacze do planu Sprintu 2:** tabela plików w repo, harmonogram (Sprint 3 rozpisuje W6), W4.

### 1.31 (30 XI) — demo Sprintu 1 zaliczone

- **W4:** demo odegrane, wszystkie 6 punktów przeszły. Status „W toku”, bo Sprint 2 nie jest jeszcze rozpisany. Na issue #8 zaznaczony pierwszy punkt.

### 1.30 (29 XI) — poprawki spójności z kodem

- **A3, krok 10:** bez „zatrzymaj ping” — ping bez otwartego gniazda sam nie idzie (jak w A4 i w kodzie).
- **A2, krok 2:** statystyka `drv` co sekundę zawiera też bieżące `g`, `s`, `c` (jak w kodzie; korzysta z tego demo, punkt 6). To samo w `tools/mock-car/README.md`.
- **Struktura projektu:** pętla 20 Hz jest w `src/app/drive.tsx`, a `src/drive/` ma czyste funkcje (pedały, skręt); dopisany `src/navigation.ts`. To samo w `README.md`, gdzie doszło też `npm test` w tabeli komend.
- **Kontekst v2.46:** sekcja 1 — aktualny stan aplikacji (łączność, prototyp jazdy, testy); sekcja 4 — wygładzanie GYRO odsyła do wzoru z sekcji 12 (było „średnia z poprzednią wartością”, czyli inny współczynnik); sekcja 12 — ponowna próba połączenia co ok. 1 s (`RECONNECT_DELAY_MS`); sekcja 0 — odesłanie do planu sprintu.

### 1.29 (29 XI) — W3 do Sprintu 2, W4 bez retro

- **W3 przeniesione do Sprintu 2:** płytka główna zamówiona, czekamy na nią. Zmienione: tabela zadań, opis W3 (dopisek na górze), harmonogram (wiersz „Razem”), tabela „Czego potrzebujecie od Wojtasa i Wojtka” (ESP32 w hotspocie — Sprint 2), ryzyka („Sprint 1 za duży”). Na GitHubie issue #7 ma etykietę `sprint-2`.
- **Demo Sprintu 1:** usunięty punkt 7 (ESP32 przez hotspot — to W3, teraz Sprint 2).
- **W4 bez retro:** tytuł „W4 — Demo, plan Sprintu 2”, zostały dwa kroki: demo i rozpisanie Sprintu 2. Issue #8 zmienione tak samo.

### 1.28 (29 XI) — A8: testy jednostkowe

- **A8 gotowe:** status w tabeli zadań i lista gotowych rzeczy w „Co jest w repo”.
- **Opis A8, krok 1:** pułapki z instalacji — paczki przeniesione do `devDependencies`, `"types": ["jest"]` w `tsconfig.json`; alias `@/` bez `moduleNameMapper`.
- **Opis A8, kroki 2–4:** przypadki ponad minimum — progi włącznie w `computeLinkBars`, czasy pedałów z tolerancją ±1 ramka, REV hamuje i rusza wstecz, symetria lewo/prawo; dlaczego bez przypadku `dx = −15` (`-0`).
- **Ryzyka:** przy zbyt dużym Sprincie 1 nie ma już czego przesuwać — zadania A i B gotowe.

### 1.27 (29 XI) — A7: prototyp ekranu jazdy

- **A7 gotowe:** status w tabeli zadań i lista gotowych rzeczy w „Co jest w repo”.
- **Opis A7, punkt 5:** pętla `drv` na `setTimeout` ze stałym rozkładem zamiast `setInterval`. Pierwsza wersja z `setInterval` przy ruchu drążka dawała 16–18 ramek/s, prawdopodobnie przez sumowanie się spóźnień tyknięć; opis problemu i poprawki pod kodem. Ekran pokazuje moc i skręt (`setShown`), nie samą moc.
- **Opis A7, punkt 6:** `usePanGesture` zamiast przestarzałego w RNGH 3 `Gesture.Pan()`.
- **Opis A7, punkt 10:** DRIVE z Home już jest (B8); doszedł przycisk „‹ WSTECZ”.
- **Plan B w A7 i ryzyko „Dwa palce naraz nie działają”:** rozstrzygnięte — dwa `GestureDetector` działają jednocześnie.
- **Kryterium A3 „aplikacja w tle”:** `FAILSAFE` sprawdzony w A7.

### 1.26 (28 XI) — A6: synchronizacja po połączeniu

- **A6 gotowe:** status w tabeli zadań i lista gotowych rzeczy w „Co jest w repo”.
- **Opis A6, kroki 2–3:** zamiast zapamiętanego profilu `p` i flagi `radioCheck` jedna zmienna `pendingRadio` (stacja z profilu albo `null`), zerowana przy pierwszej ramce `tel`. Zachowanie bez zmian.
- **Ryzyka:** przy zbyt dużym Sprincie 1 do przesunięcia zostało tylko A8 (B9 i A6 gotowe).

### 1.25 (25 XI) — porządki po A3–A5 i B10

- **„Co jest w repo”:** lista gotowych rzeczy uzupełniona o A3–A5, B9 i B10; z tabeli plików zniknął numer wersji kontekstu (aktualna jest w nagłówku tego pliku).
- **Tabela komponentów B6:** opis `ScreenHeader` zgodny z kodem (`insets.top` + 30, `MenuButton` przy górnej krawędzi wiersza).
- **Ryzyka:** rysunek auta na Home nie jest już kandydatem do uproszczenia — zrobiony w B10.
- **Kontekst, wiersz B5:** usunięta nieaktualna uwaga „Tymczasowo” (`DRIVER: <nazwa>` na Home i sekcja „Profile (test B5)” na `/dev` zniknęły w B8 i B9).

### 1.24 (24 XI) — B10: rysunek auta na Home

- **Nowe zadanie B10 (issue #53):** rysunek auta na Home — PNG z przezroczystym tłem w trzech rozmiarach, `Image` z `resizeMode="contain"`. Robi A w uzgodnieniu z Jagodą (Home to moduł B). Zamiast „do rozpisania w Sprincie 2” z wersji 1.22.
- **Układ Home względem makiety 08:** WEBCAR bliżej górnego wiersza (`paddingTop` 16 zamiast 34), auto bliżej kafelków (odstęp pod autem to połowa odstępu nad nim).

### 1.23 (24 XI) — przycisk menu w tym samym miejscu na wszystkich ekranach

- **Menu (B7):** ✕ był ok. 6 punktów niżej niż `MenuButton` na Home — `Heading` 38 bez `lineHeight` ma wiersz ok. 60 (Saira Condensed: 1,574 × rozmiar), więc wyśrodkowany przycisk zjeżdżał w dół. `marginVertical: -6` przy WEBCAR zmniejsza wiersz do 48, jak w makiecie 09 (`38px/1`); pozycje menu są przez to ok. 12 punktów wyżej. Ta sama technika co przy WEBCAR 88 na Home.
- **`ScreenHeader` (B6):** górny odstęp `insets.top + space.xl` jak na Home (ekran stawia nagłówek na samej górze, bez `SafeAreaView` od góry) i `MenuButton` przy górnej krawędzi wiersza (`alignSelf: 'flex-start'`) — dwulinijkowy tytuł jest wyższy niż 48, więc wyśrodkowany przycisk zjeżdżał w dół. Ekrany ze Sprintu 2 dostają poprawne położenie bez dodatkowego kodu.
- **`ScreenStub` (B3):** nagłówek z `ScreenHeader` zamiast własnego (zwykły tekst + `MenuButton` w `SafeAreaView` z odstępem 22 — przycisk był ok. 8 punktów wyżej niż na Home). Zaślepki wyglądają jak docelowe nagłówki. Na `/dev` przykłady `ScreenHeader` mają przez to więcej miejsca nad sobą (`/dev` ma własne `SafeAreaView`) — tylko ekran deweloperski.

### 1.22 (24 XI) — Home: miejsce na auto bez tła

- **Home (B8):** miejsce na rysunek auta bez szarego tła i ściętego rogu — auto będzie stało bezpośrednio na tle ekranu (zmiana względem makiety 08, uzgodniona z Jagodą). Układ bez zmian (`flex: 1`, `maxHeight: 250`).
- **Rysunek auta nie ma jeszcze zadania ani grafiki** — do rozpisania na planowaniu Sprintu 2 (W4): najpierw ustalić, co ma tam być (zdjęcie auta, render, ilustracja).

### 1.21 (24 XI) — A4, A5 i B8 gotowe

- **A5 gotowe:** `src/state/ConnectionContext.tsx` z `ConnectionProvider` (w `_layout.tsx`, nad `ProfileProvider`) i `useConnection()`; Home używa go zamiast stałego `offline`. Test z symulatorem: ONLINE z 4 kreskami, `w` → 1 kreska, `l` → 4, 3, 2, 1 w ok. 1,5 s (średnia z 3 pingów rośnie stopniowo), `p` → OFFLINE; rendery Home tylko przy zmianie stanu.
- **A4 i B8 gotowe:** kryteria z klawiszami `l` i `w` oraz ONLINE / OFFLINE na Home sprawdzone razem z A5.
- **Kontrakt `useConnection()` okrojony do `{ status, bars }`:** tylko tego używa Home; `pingMs`, `telemetry`, `send` i `retryNow` dojdą w zadaniach, które ich użyją. Uzgodnione z Jagodą.
- **Kontrakt `connection.ts` z `getStatus()`:** provider pyta o status co 250 ms, bo montuje się po załadowaniu czcionek i mógłby przegapić przejście na `online`.
- **Kryterium renderów w A5:** `console.log` zamiast `console.count` — ten drugi nie trafia do terminala Metro.

### 1.20 (24 XI) — A3 gotowe

- **A3 gotowe:** test z symulatorem na iPhonie przeszedł (start, klawisze `k` i `p`, wyłączony symulator, Fast Refresh, aplikacja w tle). Centrum sterowania nie przerywa połączenia (`inactive`), centrum powiadomień tak (`background`) — zgodnie z zasadą „w tle → rozłączenie”.
- **Kryterium A3 „aplikacja w tle”:** `FAILSAFE` przeniesione do A7 (symulator wypisuje go tylko po ramkach `drv`), `LED OFF` do Sprintu 2 (w Sprincie 1 taśma nigdy się nie włącza).

### 1.19 (24 XI) — A4: ping i wskaźnik łącza w toku

- **A4 w toku:** ping co 0,5 s i pomiar RTT w `src/connection/connection.ts`, `src/connection/linkQuality.ts` z `computeLinkBars`. Wszystkie 8 przypadków z tabeli sprawdzone skryptem.
- **Kontrakt `connection.ts` z `getPingAvg()`:** średnia z 3 ostatnich RTT albo `null` („— MS”). Czyta ją provider z A5.
- **`pingColor` przeniesione na Sprint 2:** używa jej tylko kafelek pingu na ekranie jazdy; Home pokazuje same kreski.
- **Kryteria z klawiszami `l` i `w` przeniesione z A4 do A5:** przed A5 nic nie pokazuje kresek.

### 1.18 (24 XI) — A3: moduł łączności w toku

- **A3 w toku:** `src/connection/connection.ts` i `startConnection()` w `_layout.tsx`. Kryteria „Gotowe, gdy” sprawdzimy razem z A4 — bez pingu symulator zamyka połączenie po 2–3 s, więc na samym A3 widać pętlę open → close → reconnect.
- **Kontrakt `useConnection()` bez `fw`:** żaden ekran z makiet nie pokazuje wersji firmware. Moduł tylko loguje ją przy `hello`. Zmienione: kontrakt, A3 krok 3, A5 krok 2.
- **A3 prostsze:** stare gniazdo odrzuca tylko sprawdzenie `socket !== ws` (bez odpinania handlerów), a ono samo gwarantuje jeden timer ponownego łączenia (bez osobnego warunku w `scheduleReconnect`). Powrót z tła łączy ponownie tylko po `background`, nie po `inactive`. Zmienione: A3 kroki 3–5, 7, 10 i 11.

### 1.17 (22 XI) — uproszczenia komponentów B6

- **`MenuButton` bez propsów:** sam odczytuje `usePathname()` i wywołuje `openMenu()`. `ScreenHeader`, `ScreenStub` i Home nie powtarzają już tego kodu, a nowe ekrany dostają poprawne wyróżnienie w menu bez dodatkowej linii.
- **Tabela B6, `SignalBars`:** dopisany `offColor` — zgaszone kreski są zwykle `disabled`, ale w 06 (CONNECTION LOST) czerwonawe `#4a3432`; tego koloru nie ma jeszcze w `theme.ts`.
- **`Button`:** wygląd wariantów `outline` i `danger` w jednym obiekcie `VARIANTS` (jak `SIZES` w `PrimaryButton`) zamiast osobnych warunków. Propsy bez zmian.

### 1.16 (22 XI) — B9 gotowe, wszystkie zadania B ze Sprintu 1 zrobione

- **B9 gotowe:** `/dev` z katalogiem komponentów i przyciskami Reset bazy, + Dodaj profil, Aktywuj następny i Profile z makiet. Z zadań B zostaje tylko podłączenie `useConnection()` na Home po A5.
- **Kontrakt `useProfiles()` rozszerzony o `reload()`:** akcje providera wołają ją same; z zewnątrz tylko po zmianie bazy poza providerem (np. `resetDb()` na `/dev`). Zmiana dodaje pole, niczego nie psuje.
- **Kolejność `getProfiles()`:** aktywny profil jest zawsze pierwszy (pod ekran 10). Kto potrzebuje stałej kolejności (np. przełączanie po kolei), sortuje kopię listy po `id`.

### 1.15 (22 XI) — B8 gotowe (bez A5)

- **B8 gotowe poza podłączeniem A5:** Home jak makiety 08 i 08A. Stan połączenia jest tymczasowo stały (`offline`) z `TODO(A5)` — warunek „symulator wł./wył. → ONLINE/OFFLINE” sprawdzimy po A5, gdy blok z `TODO(A5)` zamieni się na `useConnection()`.
- **Makieta nie mieści się 1:1 na ekranie** (844 pt bez paska stanu i paska Home): prostokąt na auto ma `flex: 1` z `maxHeight: 250`, a WEBCAR ujemny margines — reszta wymiarów jak w makiecie.
- **Wejście na `/dev`** (punkt 3 z B9) zrobione już w B8: przytrzymanie WEBCAR, tylko gdy `__DEV__`. Linki DRIVE i DEV z B3 zniknęły z Home.

### 1.14 (22 XI) — B7 gotowe

- **B7 gotowe:** ekran Menu (09) w `src/app/menu.tsx`. Menu otwiera się przez `openMenu(from)` z `src/navigation.ts` — jedno miejsce z `router.push({ pathname: '/menu', params: { from } })`; `ScreenHeader` i `ScreenStub` podają `usePathname()`. Dotknięcie pozycji bieżącego ekranu tylko zamyka menu.

### 1.13 (22 XI) — B6 gotowe

- **B6 gotowe:** `MenuButton`, `ScreenHeader`, `InfoTile`, `SignalBars`, `Button`, `PrimaryButton`, `Dialog` w `src/components/`, wszystkie pokazane na `/dev`. Ścięty róg robi jeden wspólny `CutCornerView` (wielokąt SVG) — z dwóch sposobów ze wskazówek wybrany SVG, bo kwadrat w kolorze tła nie działa na różnych tłach ani przy ramce (CLOSE w 19). Ekrany B7, B8 i Sprintu 2 składają się z tych komponentów.
- **`Heading` bez `lineHeight`** — przy `lineHeight` równym rozmiarowi czcionki iOS ucina litery (sekcja 11 kontekstu, „Czcionki”).

### 1.12 (20 XI) — B5 gotowe

- **B5 gotowe:** `src/state/ProfileContext.tsx` (`ProfileProvider`, `useProfiles()`), Provider w `_layout.tsx`. Ekrany B czytają i zmieniają profile przez `useProfiles()`. Dla A6: w `activate` i `update` są komentarze `TODO(A6)` w miejscach wywołania `syncActiveProfile()`.

### 1.11 (16 XI) — poprawki spójności

- **„Co jest w repo”:** opis stanu projektu uwzględnia gotowe A1, A2 i B4 (było: „logiki jeszcze nie ma”).
- **B2:** poprawna ścieżka makiet `context/WebCar_-_all_screens.html`.
- **Kontrakt (4 punkty styku):** `send()`, `setLed()` i sync jako „A → B” (było „B → A”) — strzałka wszędzie oznacza „kto komu udostępnia”.

### 1.10 (16 XI) — A2 gotowe, połączenie zamykane po 2 s ciszy

- **A2 gotowe:** `tools/mock-car/server.js` i `tools/mock-car/README.md`. Kod startowy usunięty z planu — jedyna wersja jest w repo.
- **Martwe połączenie zamyka firmware:** po ok. 2 s bez żadnej wiadomości od aplikacji firmware zamyka WebSocket (odliczanie od nawiązania połączenia), a taśmę gasi po zamknięciu połączenia. Wcześniej po 2 s ciszy tylko gasił taśmę, a połączenie zostawało otwarte. Zmienione: W2, A2, A3 (kryterium Fast Refresh), harmonogram firmware'u; w kontekście sekcje 6, 7, 9 i 12 oraz stan prac A2 w sekcji 8.

### 1.9 (15 XI) — `app_state` z kluczem obcym

- **B4, poprawka schematu:** `app_state` zamiast słownika `key`/`value` ma jeden wiersz (`id = 1`) z kolumną `active_profile_id INTEGER NOT NULL REFERENCES profiles(id)`. `getDb()` włącza `PRAGMA foreign_keys = ON` po każdym otwarciu; bazę otwieramy tylko przez `getDb()`. `resetDb()` usuwa `app_state` przed `profiles`. Migracja do v2 niepotrzebna — żaden ekran nie tworzył jeszcze bazy.

### 1.8 (14 XI) — B3 gotowe

- **B3 gotowe:** opcje tras `menu` i `drive`, blokada pionu, płytki stos przez `navigateFromMenu()` w `src/navigation.ts`, lista `MENU_ITEMS` w `src/app/menu.tsx`.

### 1.7 (14 XI) — B4 gotowe

- **B4 gotowe:** `src/db/db.ts` i `src/db/profiles.ts`. `getActiveProfile()` jest dostępne dla A6.

### 1.6 (14 XI) — zasady commitów i PR

- **Zasady pracy:** commity i PR po polsku, tytuł PR jak opis commita (`ID: co zmienia`), w opisie PR `Closes #numer` z numerem issue zadania.

### 1.5 (14 XI) — A1 gotowe

- **A1 gotowe:** `src/connection/protocol.ts` i `src/config.ts`.
- **`MOCK_HOST` z Expo zamiast IP na sztywno:** adres laptopa z `Constants.expoConfig.hostUri`, więc nie trzeba go zmieniać przy każdej sieci ani osobno u każdej osoby.

### 1.4 (14 XI) — ekrany w `src/app/`

- **Ekrany przeniesione z `app/` do `src/app/`**, jak w szablonie Expo. Zmienione drzewo struktury projektu i ścieżki w A3, A5, A7, B1, B3, B5, B7 i B9.

### 1.3 (11 XI) — bez dat w planie, protokół v1.0

- **Usunięte daty** z harmonogramu, tabeli zadań, nagłówków zadań i ryzyk; zostały tylko daty wersji dokumentów. Tabela firmware podaje sprint zamiast dnia.
- **Usunięte szacunki czasu** z nagłówków zadań, tabeli zadań (kolumna „Czas”), sumy godzin i założenia czasu sprintu.
- **Nazwy kolorów jak w `src/theme.ts`:** `colors.background` i `colors.disabledBackground` (było `bg` i `disabledBg`) w B2, B3 i B6.
- **Bez review i spotkań:** usunięte przeglądy PR przez drugą osobę (podział pracy, zasady, kontrakt, Definition of Done, kolumna Review) i punkt o spotkaniach.
- **W2 gotowe:** usunięty krok i punkt „Gotowe, gdy” o terminie testu W3. Protokół v1.0 zamrożony w kontekście v2.20.

### 1.2 (8 XI) — skręt stopniowy, plik w Markdown

Dokument dostosowany do kontekstu v2.19 i przeniesiony z PDF do Markdown (`.md`), żeby dało się go zmieniać razem z kodem.

- **Skręt stopniowy zamiast zero-jedynkowego:** `s` w `drv` to liczba całkowita −100…100 (było −1/0/1); kąt kół proporcjonalny do wychylenia gałki albo przechyłu telefonu. Firmware przelicza `s` liniowo na 1250…1750 µs. Kierunkowskazy z histerezą (\|s\| ≥ ok. 30 włącza, < ok. 20 wyłącza). Zmienione: demo (pkt 6), W2, W3, A1 (`DrvMsg.s: number`; `GYRO_DEADZONE_DEG`, `GYRO_MAX_DEG`, `GYRO_SMOOTHING` zamiast `GYRO_ON_DEG` / `GYRO_OFF_DEG`), A2 (obcięcie `s` do ±100), A7 (`stickToSteer()` w `src/drive/steering.ts`, nowy punkt „Gotowe, gdy”), A8 (testy skrętu), tabela firmware (22 XI, 26 XI), ryzyka (drgające serwo), struktura projektu (`src/drive/`).
- **Statusy zadań** zgodne z tablicą na GitHubie (W1, B1, B2 — gotowe; B3 — w toku).
- **„Co jest w repo”:** tabela opisuje pliki, które faktycznie są w repo; materiały spoza repo wymienione pod tabelą. Nagłówek ze stanem, datą i numerem wersji jak w kontekście.

### 1.1 (3 XI)

Dokument dostosowany do kontekstu v2.14 i aktualnych makiet. Najważniejsze zmiany względem wersji 1.0 (2 XI):

- **Profil startowy:** przy pierwszym starcie jest jeden profil DRIVER z wartościami domyślnymi z sekcji 7 (limit 30 %, auto-stop 30 cm, jasność 50 %, klakson 1, głośność 15, radio OFF) zamiast czterech profili z makiet. Profile z makiet dodaje przycisk w `/dev` (B9). Zmienione: demo, B4, B8, B9, A6.
- **Ping co 0,5 s na każdym ekranie** (było 1 s). Firmware gasi taśmę po zamknięciu połączenia albo 2 s bez wiadomości — symulator to naśladuje. Zmienione: W2, A1, A2, A4.
- **Synchronizacja po połączeniu wysyła też `act led`** zgodnie z bieżącym ekranem. W kontrakcie doszło `setLed()`, a `syncActiveProfile()` obsługuje radio i autozapis ustawień w Sprincie 2. Zmienione: kontrakt, A6, B5, A7 (uwaga na Sprint 2).
- **`act horn` bez numeru** — zawsze gra dźwięk z `cfg.horn`. Klakson w tabeli firmware przeniesiony do 29 XI, bo gra z DFPlayera. Zmienione: A1, W2, tabela firmware.
- **Ekrany ustawień bez SAVE (autozapis)** i nowy stan 05A (CAMERA CONNECTION LOST). Zmienione: tabele obszarów, harmonogram, B6, tabela firmware, ryzyka.
- **Motyw i komponenty wg aktualnego HTML:** brakujące kolory, styl nieaktywnego przycisku, `Dialog` oddzielony od okna formularza (11, 11A), dwa rozmiary `SignalBars`, wyróżnienie w menu (`accentTint`).
- **Drobne poprawki:** `@types/jest` w A8 (bez niego `tsc` nie zna `expect`), przejście w tło bez ponownego łączenia (A3), `supportedOrientations` z `'landscape'` w `Dialog`, A5 zgodny z kontraktem, symulator z blokadą auto-stopu jak w sekcji 4, imiona Wojtas i Wojtek jak w sekcji 1 kontekstu.
