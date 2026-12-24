import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedSlider } from '@/components/SegmentedSlider';
import { Toggle } from '@/components/Toggle';
import { Label } from '@/components/Typography';
import type { ProfileChanges } from '@/db/profiles';
import { useProfiles } from '@/state/ProfileContext';
import { colors, space } from '@/theme';

const STEERING_OPTIONS = [
  { label: 'Stick', value: 'STICK' },
  { label: 'Gyro', value: 'GYRO' },
] as const;

const OFF_ON = [
  { label: 'Off', value: false },
  { label: 'On', value: true },
] as const;

// Ekran Drive settings (13). Autozapis bez SAVE: każda zmiana od razu trafia
// do aktywnego profilu, a update() wysyła cfg do auta, gdy jest połączenie.
// GYRO i kamera działają dopiero w Sprincie 3 — tu tylko zapisujemy ustawienie.
export default function DriveSettingsScreen() {
  const { activeProfile, update } = useProfiles();
  const insets = useSafeAreaInsets();

  function save(changes: ProfileChanges) {
    if (!activeProfile) return;
    update(activeProfile.id, changes).catch((e) =>
      console.error('Nie udało się zapisać ustawień jazdy', e),
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Drive settings" />
      {activeProfile && (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, space.xl) },
          ]}
        >
          <View>
            <Label size={13}>Steering mode</Label>
            <View style={styles.steering}>
              <Toggle
                size="large"
                options={STEERING_OPTIONS}
                value={activeProfile.steering}
                onChange={(steering) => save({ steering })}
              />
            </View>
          </View>

          <View style={styles.extraGap}>
            <SegmentedSlider
              label="Power limit"
              size="large"
              unit="%"
              value={activeProfile.powerLimit}
              min={0}
              max={100}
              step={5}
              onChangeEnd={(powerLimit) => save({ powerLimit })}
            />
          </View>

          <SegmentedSlider
            label="Auto-stop"
            size="large"
            unit="cm"
            maxLabel="100 cm"
            color={colors.info}
            value={activeProfile.autostopCm}
            min={0}
            max={100}
            step={5}
            onChangeEnd={(autostopCm) => save({ autostopCm })}
          />

          <View style={[styles.toggleRow, styles.extraGap]}>
            <Label size={18} color={colors.muted2}>
              Blinkers
            </Label>
            <Toggle
              options={OFF_ON}
              value={activeProfile.blinkers}
              onChange={(blinkers) => save({ blinkers })}
            />
          </View>

          <View style={styles.toggleRow}>
            <Label size={18} color={colors.muted2}>
              Camera
            </Label>
            <Toggle
              options={OFF_ON}
              value={activeProfile.camera}
              onChange={(camera) => save({ camera })}
            />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // Odstępy z makiety 13: 26 między sekcjami, +14 nad POWER LIMIT i BLINKERS.
  content: { paddingHorizontal: space.l, gap: 26 },
  extraGap: { marginTop: 14 },
  steering: { marginTop: 12 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
});
