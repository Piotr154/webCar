import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Heading, Label, Mono } from '@/components/Typography';
import type { Profile } from '@/db/profiles';
import { colors } from '@/theme';

const PENCIL = 'M3 13l.8-3.2L10.5 3.1l2.4 2.4-6.7 6.7z';
const TRASH = 'M2.5 4.2h11M6 4.2V2.4h4v1.8M4.2 4.2l.7 9.4h6.2l.7-9.4';

type Props = {
  profile: Profile;
  active: boolean;
  selected: boolean;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

// Karta profilu z makiet 10 i 10A.
// Aktywna: większa, ACTIVE, kafelki LIMIT i HORN, bez kosza.
// Zaznaczona (10A): żółtawe tło i obwódka, też bez kosza.
export function ProfileCard({
  profile,
  active,
  selected,
  onPress,
  onEdit,
  onDelete,
}: Props) {
  const name = profile.name;

  if (active) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${name}, active`}
        style={styles.activeCard}
      >
        <View style={styles.titleRow}>
          <View
            style={[styles.swatchLarge, { backgroundColor: profile.ledColor }]}
          />
          <Heading size={36} style={styles.name}>
            {name}
          </Heading>
          <Label size={12} color={colors.onAccent} style={styles.badge}>
            Active
          </Label>
        </View>
        <View style={styles.statsRow}>
          <Stat label="Limit" value={`${profile.powerLimit}%`} accent />
          <Stat label="Horn" value={String(profile.horn).padStart(2, '0')} />
          <IconButton
            path={PENCIL}
            label={`Edit ${name}`}
            onPress={onEdit}
            wide
          />
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={name}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.titleRow}>
        <View style={[styles.swatch, { backgroundColor: profile.ledColor }]} />
        <Heading
          size={28}
          color={selected ? colors.text : colors.muted}
          style={styles.name}
        >
          {name}
        </Heading>
        <IconButton path={PENCIL} label={`Edit ${name}`} onPress={onEdit} />
        {!selected && (
          <IconButton
            path={TRASH}
            label={`Delete ${name}`}
            onPress={onDelete}
          />
        )}
      </View>
    </Pressable>
  );
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Mono size={12} color={colors.muted2} style={styles.statLabel}>
        {label.toUpperCase()}
      </Mono>
      <Heading size={26} color={accent ? colors.accent : colors.text2}>
        {value}
      </Heading>
    </View>
  );
}

function IconButton({
  path,
  label,
  onPress,
  wide = false,
}: {
  path: string;
  label: string;
  onPress: () => void;
  wide?: boolean; // ołówek na aktywnej karcie: 62 szerokości, wysokość wiersza
}) {
  const size = wide ? 21 : 16;
  return (
    <Pressable
      onPress={onPress}
      hitSlop={wide ? 0 : 4}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.icon,
        wide ? styles.iconWide : styles.iconSquare,
        pressed && styles.pressed,
      ]}
    >
      <Svg width={size} height={size} viewBox="0 0 16 16">
        <Path
          d={path}
          fill="none"
          stroke={colors.muted}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  activeCard: {
    backgroundColor: colors.surfaceHigh,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
    padding: 18,
  },
  // Zwykła karta ma niewidoczną obwódkę 1,5, żeby przy zaznaczeniu (10A)
  // nie zmieniała wysokości; padding pomniejszony o tę obwódkę.
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderLeftWidth: 4,
    borderLeftColor: colors.borderSoft,
    paddingVertical: 14.5,
    paddingLeft: 18,
    paddingRight: 16.5,
  },
  cardSelected: {
    backgroundColor: colors.accentTint,
    borderColor: colors.accentRing,
    borderLeftColor: colors.accent,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 16, height: 16, marginRight: 4 },
  swatchLarge: { width: 18, height: 18, marginRight: 4 },
  name: { flex: 1 },
  badge: {
    backgroundColor: colors.accent,
    paddingVertical: 7,
    paddingHorizontal: 10,
    letterSpacing: 1.7,
  },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  stat: { flex: 1, backgroundColor: colors.surfaceLow, padding: 12 },
  statLabel: { letterSpacing: 1.2 },
  icon: {
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSquare: { width: 48, height: 48 },
  iconWide: { width: 62 },
  pressed: { opacity: 0.6 },
});
