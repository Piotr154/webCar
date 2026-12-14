import { computeLinkBars, pingColor } from '@/connection/linkQuality';
import { colors } from '@/theme';

test.each([
  { rssi: -50, ping: 20, ms: 100, bars: 4, why: 'spełnia progi 4 kresek' },
  { rssi: -50, ping: 45, ms: 100, bars: 3, why: 'decyduje ping' },
  { rssi: -70, ping: 20, ms: 100, bars: 2, why: 'decyduje RSSI' },
  { rssi: -80, ping: 20, ms: 100, bars: 1, why: 'RSSI poniżej -75' },
  { rssi: -50, ping: 120, ms: 100, bars: 1, why: 'ping powyżej 100' },
  { rssi: -50, ping: 20, ms: 700, bars: 1, why: 'ponad 0,5 s bez telemetrii' },
  { rssi: -50, ping: 20, ms: 1500, bars: 0, why: 'CONNECTION LOST' },
  {
    rssi: -60,
    ping: null,
    ms: 100,
    bars: 3,
    why: 'bez pingu liczy się samo RSSI',
  },
  {
    rssi: -55,
    ping: 30,
    ms: 100,
    bars: 4,
    why: 'progi włącznie (≥ -55, ≤ 30)',
  },
  {
    rssi: -50,
    ping: 20,
    ms: 500,
    bars: 4,
    why: 'dokładnie 0,5 s to jeszcze nie przerwa',
  },
  {
    rssi: -50,
    ping: 20,
    ms: 1000,
    bars: 1,
    why: 'dokładnie 1 s to jeszcze nie LOST',
  },
])('$why → $bars', ({ rssi, ping, ms, bars }) => {
  expect(computeLinkBars(rssi, ping, ms)).toBe(bars);
});

test.each([
  { bars: 4, color: colors.text },
  { bars: 3, color: colors.text },
  { bars: 2, color: colors.accent },
  { bars: 1, color: colors.danger },
  { bars: 0, color: colors.danger },
])('pingColor($bars) → $color', ({ bars, color }) => {
  expect(pingColor(bars)).toBe(color);
});
