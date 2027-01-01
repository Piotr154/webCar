# mock-car

Symulator auta WebCar. Mówi tym samym protokołem WebSocket co ESP32,
więc aplikację da się uruchomić i testować bez pojazdu.

## Uruchomienie

```sh
cd tools/mock-car
npm install
node server.js
```

Serwer nasłuchuje na `ws://<adres komputera>:8080/ws`. Aplikacja łączy się z nim,
gdy w `src/config.ts` jest `USE_MOCK = true` — adres komputera bierze z Expo,
więc telefon i komputer muszą być w tej samej sieci.

Uruchamiaj w zwykłym terminalu (Terminal.app, terminal VS Code) — serwer czyta
pojedyncze klawisze i bez terminala się nie uruchomi.

## Zachowanie

- po połączeniu wysyła `hello`, potem telemetrię `tel` co 100 ms
- odpowiada `pong` na `ping`
- `drv`: E-STOP i blokada auto-stopu zerują moc, skręt obcięty do −100…100
- failsafe: brak `drv` > 1 s → moc 0, koła prosto; jeśli ostatnie `g` z aplikacji było ≠ 0 (auto jechało), włącza też E-STOP (`es` = 1, w konsoli `FAILSAFE w trakcie jazdy → E-STOP`)
- po 1 s bez żadnej wiadomości od aplikacji zamyka połączenie (samo połączenie liczy się jak wiadomość)
- oba progi sprawdza co 10 ms, więc działają praktycznie równo po 1 s
- po zamknięciu połączenia gasi podświetlenie (`LED OFF` w konsoli)
- nowe połączenie zamyka poprzednie (`zamykam poprzednie połączenie` w konsoli)
- co sekundę wypisuje, ile ramek `drv` przyszło, jaka była najdłuższa przerwa i bieżące `g`, `s`, `c`

## Klawisze

| Klawisz     | Działanie                                                                   |
| ----------- | --------------------------------------------------------------------------- |
| `p`         | pauza / wznowienie telemetrii (utrata łącza)                                |
| `k`         | zerwanie połączenia                                                         |
| `l`         | opóźnienie `pong` +120 ms / bez opóźnienia                                  |
| `w`         | słaby sygnał (RSSI −80) / normalny                                          |
| `e`         | błąd przedniego czujnika (`d1: null`) / normalny                            |
| `a`         | auto-stop — tylko przy tempomacie (`c` = 1); `as` = 1 aż do `drv` z `g` = 0 |
| `r`         | radio gra (utwór 3) / nie gra                                               |
| `q`, Ctrl+C | wyjście                                                                     |

Przy pauzie `p` dłuższej niż 3 s aplikacja co ok. 3 s porzuca połączenie i łączy się od nowa, więc w konsoli powtarza się `klient połączony`, zwykle razem z `zamykam poprzednie połączenie` — tak ma być.

## Test bez aplikacji

```sh
npx wscat -c ws://localhost:8080/ws -x '{"t":"ping","id":1}' -w 2
```

`wscat` wysyła ping zaraz po połączeniu (`-x`) i czeka 2 s (`-w 2`). Ręcznie nie da się tego zrobić, bo serwer zamyka połączenie po 1 s ciszy.
Powinny przyjść `hello`, ramki `tel` i `{"t":"pong","id":1}`, a ok. 1 s później serwer zamknie połączenie — tak ma być.

Klawisz `a` sprawdzaj z aplikacją: jazda do przodu, CRUISE, potem `a`.
