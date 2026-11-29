import { STICK_DEADZONE_PT } from '@/config';

export function stickToSteer(dx: number, radius: number): number {
  const dist = Math.abs(dx);
  if (dist < STICK_DEADZONE_PT) return 0;
  const ratio = Math.min(
    1,
    (dist - STICK_DEADZONE_PT) / (radius - STICK_DEADZONE_PT),
  );
  return Math.round(Math.sign(dx) * ratio * 100);
}
