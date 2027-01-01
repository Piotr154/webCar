# WebCar — aplikacja mobilna

Aplikacja na iPhone'a do sterowania samochodem RC WebCar (React Native + Expo, tylko iOS).
Opis działania, protokół i ekrany: `context/WebCar_kontekst.md`. Podział pracy i zadania: `context/plan_sprintu_1.md` (zasady, Sprint 1), `context/plan_sprintu_2.md` (Sprint 2) i `context/plan_sprintu_3.md` (Sprint 3).

## Wymagania

- Node.js w wersji LTS (co najmniej 22.13; oboje używajcie tej samej wersji głównej)
- Git
- Expo Go na iPhonie (App Store)
- VS Code z rozszerzeniami z `.vscode/extensions.json` (VS Code sam je zaproponuje)

## Pierwsze uruchomienie (po `git clone` albo `git pull`, który zmienił `package.json`)

```bash
npm install
```

## Uruchomienie

```bash
npx expo start
```

Zeskanuj kod QR Aparatem na iPhonie → otworzy się w Expo Go. iPhone i komputer muszą być w tej samej sieci,
a Expo Go musi mieć zgodę na sieć lokalną (Ustawienia → Prywatność i ochrona → Sieć lokalna).

Na komputerze (`npx expo login`) i w Expo Go na telefonie musi być zalogowane to samo konto Expo —
inaczej Expo Go nie otworzy projektu.

Aplikacja łączy się z symulatorem auta (`USE_MOCK = true` w `src/config.ts`). Uruchom go w drugim terminalu:
`tools/mock-car/README.md`. Bez niego na ekranie głównym jest OFFLINE, a przycisk DRIVE jest nieaktywny.

Jeśli telefon nie łączy się z komputerem, podłącz komputer do hotspotu iPhone'a. Sam tunel otworzy aplikację,
ale symulator auta przez niego nie działa:

```bash
npx expo start --tunnel
```

Żółty komunikat `Unable to run simctl` można ignorować — dotyczy symulatora iOS z Xcode, którego nie używamy.

## Przydatne komendy

| Komenda                     | Co robi                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `npx expo install <paczka>` | instaluje bibliotekę w wersji zgodnej z Expo Go — zawsze zamiast `npm install <paczka>` |
| `npm run typecheck`         | sprawdza typy TypeScript (`tsc --noEmit`) — przed każdym PR                             |
| `npm test`                  | testy jednostkowe (Jest) — przed każdym PR, który zmienia testowany kod                 |
| `npm run format`            | formatuje kod Prettierem                                                                |
| `npx expo-doctor`           | diagnozuje problemy z zależnościami                                                     |

Nie uruchamiajcie `npm audit fix --force` — podmienia wersje paczek na niezgodne z Expo.

## Struktura

```
src/app/          ekrany (expo-router) — każdy plik to ekran
src/components/   wspólne komponenty UI (B); drive/ — elementy ekranu jazdy (A)
src/connection/   łączność z autem (A)
src/drive/        model pedałów i skręt (A); pętla 20 Hz jest w src/app/drive.tsx
src/db/           SQLite (B: profile, A: sesje)
src/state/        konteksty React (A: połączenie, B: profile)
tools/mock-car/   symulator auta (A)
context/          dokumentacja projektu
```

Importy z `src/` przez alias `@/`, np. `import { ScreenStub } from '@/components/ScreenStub';`.

## Zasady pracy

- `main` zawsze działa na iPhonie. Praca na gałęziach `a/A3-connection`, `b/B4-sqlite` (osoba + ID zadania).
- Pull request → merge.
- **Commity i PR po polsku.** Opis commita i tytuł PR: `ID: co zmienia`, np. `A2: symulator auta`. Zmiany samej dokumentacji: `Kontekst v2.22, plan 1.5: co zmienia`. W opisie PR krótko, co się zmienia, i linijka `Closes #10` z numerem issue zadania — GitHub zamknie je po merge'u. Numer issue to nie ID zadania (A2 = #10), sprawdź go na tablicy.
- Nazwy w kodzie po angielsku, formatowanie Prettier (formatowanie przy zapisie jest włączone w `.vscode/settings.json`).

## Decyzje

- **W1:** projekt z szablonu `create-expo-app` (Expo SDK 58). Ekrany w `src/app/`, jak w szablonie. Nie tworzymy `app/` w katalogu głównym — expo-router użyłby tylko jednego z tych folderów.
- **B1 — kursywa Saira Condensed:** `fontStyle: 'italic'` nie działa na iOS (Saira nie ma wersji kursywnej), więc nagłówki są pochylone przez `transform: [{ skewX: '-10deg' }]` w komponencie `Heading` (`src/components/Typography.tsx`). `fontFamily` ustawiamy tylko w `Typography.tsx` i `theme.ts`.
