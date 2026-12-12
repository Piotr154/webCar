import { Pressable, StyleSheet, View } from 'react-native';

import { Heading } from '@/components/Typography';
import { colors } from '@/theme';

export type ToggleOption<T> = { label: string; value: T };

type Props<T> = {
  options: readonly [ToggleOption<T>, ToggleOption<T>];
  value: T;
  onChange: (value: T) => void;
  // large — STEERING MODE z 13 (dwa osobne kafelki na całą szerokość)
  // compact — BLINKERS i CAMERA z 13 (wspólna ramka, komórki 76×56)
  size?: 'large' | 'compact';
};

export function Toggle<T>({
  options,
  value,
  onChange,
  size = 'compact',
}: Props<T>) {
  const large = size === 'large';

  return (
    <View
      accessibilityRole="radiogroup"
      style={large ? styles.largeRow : styles.compactRow}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.label}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => {
              if (!selected) onChange(option.value);
            }}
            style={({ pressed }) => [
              large ? styles.largeCell : styles.compactCell,
              selected && styles.selected,
              selected && large && styles.selectedBorder,
              pressed && !selected && styles.pressed,
            ]}
          >
            <Heading
              size={large ? 28 : 24}
              color={selected ? colors.onAccent : colors.text2}
            >
              {option.label}
            </Heading>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  largeRow: { flexDirection: 'row', gap: 8 },
  // Obie komórki mają ramkę, żeby były tej samej wysokości;
  // zaznaczona dostaje żółtą ramkę (styles.selectedBorder), żeby zlewała się z tłem.
  largeCell: {
    flex: 1,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  compactRow: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  compactCell: {
    width: 76,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.accent },
  selectedBorder: { borderColor: colors.accent },
  pressed: { opacity: 0.6 },
});
