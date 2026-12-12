import { StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

// Ikonka korektora przy stacji, która faktycznie gra (18).
const BARS = [8, 14, 11];

export function EqualizerIcon() {
  return (
    <View style={styles.box}>
      {BARS.map((height, i) => (
        <View key={i} style={[styles.bar, { height }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 34,
    height: 30,
    marginVertical: -4,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 3,
    backgroundColor: colors.accentDeep,
  },
  bar: { width: 4, backgroundColor: colors.accent },
});
