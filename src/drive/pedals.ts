import {
  ACCEL_0_100_MS,
  BRAKE_100_0_MS,
  DECEL_100_0_MS,
  DRV_INTERVAL_MS,
} from '@/config';

export type Pedal = 'FWD' | 'REV' | null;
export type PedalAction = Pedal | 'BRAKE';

const ACC = (100 * DRV_INTERVAL_MS) / ACCEL_0_100_MS;
const DEC = (100 * DRV_INTERVAL_MS) / DECEL_100_0_MS;
const BRK = (100 * DRV_INTERVAL_MS) / BRAKE_100_0_MS;

export function isBrakePress(pedal: 'FWD' | 'REV', power: number): boolean {
  const g = Math.round(power);
  return pedal === 'FWD' ? g < 0 : g > 0;
}

export function nextPower(p: number, action: PedalAction): number {
  if (action === 'FWD') p += ACC;
  else if (action === 'REV') p -= ACC;
  else {
    const step = action === 'BRAKE' ? BRK : DEC;
    p = p > 0 ? Math.max(0, p - step) : Math.min(0, p + step);
  }
  return Math.max(-100, Math.min(100, p));
}
