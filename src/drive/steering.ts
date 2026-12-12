import { STICK_DEADZONE } from '@/config';

// Strefa martwa to ułamek promienia, więc skaluje się razem z drążkiem.
export function stickToSteer(dx: number, radius: number): number {
  const deadzone = STICK_DEADZONE * radius;
  const dist = Math.abs(dx);
  if (dist < deadzone) return 0;
  const ratio = Math.min(1, (dist - deadzone) / (radius - deadzone));
  return Math.round(Math.sign(dx) * ratio * 100);
}
