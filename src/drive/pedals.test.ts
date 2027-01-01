import {
  ACCEL_0_100_MS,
  BRAKE_100_0_MS,
  DECEL_100_0_MS,
  DRV_INTERVAL_MS,
} from '@/config';
import { isBrakePress, nextPower, type PedalAction } from '@/drive/pedals';

function msUntil(p: number, pedal: PedalAction, done: (p: number) => boolean) {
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
  expect(50 - nextPower(50, 'BRAKE')).toBeGreaterThan(50 - nextPower(50, null));
});

test('hamowanie zatrzymuje się na 0 w obu kierunkach', () => {
  let fwd = 10;
  let rev = -10;
  for (let i = 0; i < 40; i++) {
    fwd = nextPower(fwd, 'BRAKE');
    rev = nextPower(rev, 'BRAKE');
  }
  expect(fwd).toBe(0);
  expect(rev).toBe(0);
});

test('przeciwny pedał w trakcie jazdy hamuje', () => {
  expect(isBrakePress('REV', 30)).toBe(true);
  expect(isBrakePress('FWD', -30)).toBe(true);
});

test('pedał na postoju albo w kierunku jazdy nie hamuje', () => {
  expect(isBrakePress('REV', 0)).toBe(false);
  expect(isBrakePress('FWD', 0)).toBe(false);
  expect(isBrakePress('REV', 0.4)).toBe(false);
  expect(isBrakePress('REV', -30)).toBe(false);
  expect(isBrakePress('FWD', 30)).toBe(false);
});

test('FWD: 0 → 100 w czasie ACCEL_0_100_MS (±1 ramka)', () => {
  const ms = msUntil(0, 'FWD', (p) => p >= 100);
  expect(Math.abs(ms - ACCEL_0_100_MS)).toBeLessThanOrEqual(DRV_INTERVAL_MS);
});

test('bez pedału: 100 → 0 w czasie DECEL_100_0_MS (±1 ramka)', () => {
  const ms = msUntil(100, null, (p) => p <= 0);
  expect(Math.abs(ms - DECEL_100_0_MS)).toBeLessThanOrEqual(DRV_INTERVAL_MS);
});

test('hamowanie 100 → 0 w czasie BRAKE_100_0_MS (±1 ramka)', () => {
  const ms = msUntil(100, 'BRAKE', (p) => p <= 0);
  expect(Math.abs(ms - BRAKE_100_0_MS)).toBeLessThanOrEqual(DRV_INTERVAL_MS);
});
