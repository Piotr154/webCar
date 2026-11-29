import {
  ACCEL_0_100_MS,
  BRAKE_100_0_MS,
  DECEL_100_0_MS,
  DRV_INTERVAL_MS,
} from '@/config';

export type Pedal = 'FWD' | 'REV' | null;

const ACC = (100 * DRV_INTERVAL_MS) / ACCEL_0_100_MS;
const DEC = (100 * DRV_INTERVAL_MS) / DECEL_100_0_MS;
const BRK = (100 * DRV_INTERVAL_MS) / BRAKE_100_0_MS;

export function nextPower(p: number, pedal: Pedal): number {
  if (pedal === 'FWD') p = p >= 0 ? p + ACC : p + BRK;
  else if (pedal === 'REV') p = p <= 0 ? p - ACC : p - BRK;
  else p = p > 0 ? Math.max(0, p - DEC) : Math.min(0, p + DEC);
  return Math.max(-100, Math.min(100, p));
}
