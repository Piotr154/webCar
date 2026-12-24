import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Heading, Mono } from '@/components/Typography';
import { colors } from '@/theme';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
  number?: string; // „01” przed nazwą; bez numeru — wiersz OFF z 18
  right?: ReactNode; // np. EqualizerIcon przy grającej stacji (18)
  // sound — dźwięki klaksonu z 14 (nazwa pismem Mono)
  // station — stacje radia z 18 (nazwa pismem Heading, szara kreska z lewej)
  variant?: 'sound' | 'station';
};

export function ListRow({
  label,
  selected,
  onPress,
  number,
  right,
  variant = 'station',
}: Props) {
  const station = variant === 'station';
  const isOff = station && number === undefined;

  return (
    <Pressable
      onPress={() => {
        if (!selected) onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [
        styles.row,
        station ? styles.station : styles.sound,
        selected && styles.selected,
        pressed && !selected && styles.pressed,
      ]}
    >
      {number !== undefined && (
        <Heading size={20} color={selected ? colors.accent : colors.muted3}>
          {number}
        </Heading>
      )}
      {station ? (
        <Heading
          size={isOff ? 20 : 22}
          // Zaznaczone OFF (18A) ma żółty napis, zaznaczona stacja (18) — biały.
          color={
            selected
              ? isOff
                ? colors.accent
                : colors.text
              : isOff
                ? colors.muted3
                : colors.text2
          }
          style={styles.label}
        >
          {label}
        </Heading>
      ) : (
        <Mono
          size={14}
          color={selected ? colors.text : colors.muted}
          style={styles.label}
        >
          {label.toUpperCase()}
        </Mono>
      )}
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    borderLeftWidth: 3,
  },
  // W 14 niezaznaczony wiersz nie ma kreski — dajemy ją w kolorze tła,
  // żeby tekst nie przeskakiwał o 3 px przy zaznaczeniu.
  sound: {
    paddingVertical: 16,
    backgroundColor: colors.surfaceLow,
    borderLeftColor: colors.surfaceLow,
  },
  station: {
    paddingVertical: 15,
    backgroundColor: colors.surface,
    borderLeftColor: colors.borderSoft,
  },
  selected: {
    backgroundColor: colors.accentTint,
    borderLeftColor: colors.accent,
  },
  pressed: { opacity: 0.6 },
  label: { flex: 1 },
});
