import { Pressable, StyleSheet, View } from 'react-native';

import { colors as themeColors } from '@/theme';

type Props = {
  colors: readonly string[]; // zwykle underglowColors z theme.ts
  value: string;
  onChange: (color: string) => void;
};

// Kolory porównujemy bez wielkości liter: '#c0308a' to to samo co '#C0308A'.
function sameColor(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase();
}

export function ColorPicker({ colors, value, onChange }: Props) {
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {colors.map((color, i) => {
        const selected = sameColor(color, value);
        return (
          <Pressable
            key={color}
            accessibilityRole="radio"
            accessibilityLabel={`Color ${i + 1}`}
            accessibilityState={{ checked: selected }}
            onPress={() => {
              if (!selected) onChange(color);
            }}
            style={({ pressed }) => [
              styles.swatch,
              { backgroundColor: color },
              selected && styles.selected,
              pressed && !selected && styles.pressed,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  swatch: { flex: 1, aspectRatio: 1 },
  // Obwódka na zewnątrz próbnika (jak box-shadow w makiecie) — nie zmienia
  // jego rozmiaru, więc rząd się nie przesuwa przy zmianie wyboru.
  selected: { outlineWidth: 3, outlineColor: themeColors.accent },
  pressed: { opacity: 0.6 },
});
