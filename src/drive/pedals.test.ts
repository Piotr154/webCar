import {
  ACCEL_0_100_MS,
  BRAKE_100_0_MS,
  DECEL_100_0_MS,
  DRV_INTERVAL_MS,
} from '@/config';
import { nextPower, type Pedal } from '@/drive/pedals';

function msUntil(p: number, pedal: Pedal, done: (p: number) => boolean) {
  let frames = 0;
  while (!done(p) && frames < 1000) {
    p = nextPower(p, pedal);
    frames++;
  }
  return frames * DRV_INTERVAL_MS;
}

test('FWD z postoju rusza do przodu', () => {
  expect(nextPower(0, 'FWD')).toBeGreaterThan(0);
});

test('REV z postoju rusza wstecz', () => {
  expect(nextPower(0, 'REV')).toBeLessThan(0);
});

test('moc nie przekracza 100 ani -100', () => {
  expect(nextPower(100, 'FWD')).toBe(100);
  expect(nextPower(-100, 'REV')).toBe(-100);
});

test('zwalnianie nie przechodzi przez zero', () => {
  expect(nextPower(0.5, null)).toBe(0);
  expect(nextPower(-0.5, null)).toBe(0);
});

test('hamowanie jest szybsze niż zwalnianie', () => {
  expect(50 - nextPower(50, 'REV')).toBeGreaterThan(50 - nextPower(50, null));
});

test('REV w trakcie jazdy do przodu hamuje, a potem rusza wstecz', () => {
  let p = 10;
  for (let i = 0; i < 20; i++) p = nextPower(p, 'REV');
  expect(p).toBeLessThan(0);
});

test('FWD: 0 → 100 w czasie ACCEL_0_100_MS (±1 ramka)', () => {
  const ms = msUntil(0, 'FWD', (p) => p >= 100);
  expect(Math.abs(ms - ACCEL_0_100_MS)).toBeLessThanOrEqual(DRV_INTERVAL_MS);
});

test('bez pedału: 100 → 0 w czasie DECEL_100_0_MS (±1 ramka)', () => {
  const ms = msUntil(100, null, (p) => p <= 0);
  expect(Math.abs(ms - DECEL_100_0_MS)).toBeLessThanOrEqual(DRV_INTERVAL_MS);
});

test('REV: hamowanie 100 → 0 w czasie BRAKE_100_0_MS (±1 ramka)', () => {
  const ms = msUntil(100, 'REV', (p) => p <= 0);
  expect(Math.abs(ms - BRAKE_100_0_MS)).toBeLessThanOrEqual(DRV_INTERVAL_MS);
});
