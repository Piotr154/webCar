import { LINK_LEVELS, TEL_LOST_MS, TEL_STALE_MS } from '@/config';
import { colors } from '@/theme';

export function computeLinkBars(
  rssi: number | null,
  pingAvg: number | null,
  msSinceTel: number,
): 0 | 1 | 2 | 3 | 4 {
  if (msSinceTel > TEL_LOST_MS) return 0;
  if (msSinceTel > TEL_STALE_MS || rssi === null) return 1;
  for (const l of LINK_LEVELS) {
    if (rssi >= l.minRssi && (pingAvg === null || pingAvg <= l.maxPing)) {
      return l.bars;
    }
  }
  return 1;
}

export function pingColor(bars: number): string {
  if (bars >= 3) return colors.text;
  if (bars === 2) return colors.accent;
  return colors.danger;
}
