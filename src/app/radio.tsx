import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EqualizerIcon } from '@/components/EqualizerIcon';
import { ListRow } from '@/components/ListRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedSlider } from '@/components/SegmentedSlider';
import { Heading, Label } from '@/components/Typography';
import { onTelemetry } from '@/connection/connection';
import type { ProfileChanges } from '@/db/profiles';
import { useConnection } from '@/state/ConnectionContext';
import { useProfiles } from '@/state/ProfileContext';
import { colors, space } from '@/theme';

// Utwory z folderu /02/ na karcie SD (sekcja 4 kontekstu); numer = pozycja + 1.
const STATIONS = [
  'Skibidi67',
  'Tikitiki phonk',
  'Jagodafm',
  'Wojtek&Wojtek',
  'Pizzazkebabem',
];

// Heading bez lineHeight ma wiersz 1,574 × rozmiar (sekcja 11 kontekstu);
// ujemny margines daje wiersz o wysokości samej czcionki, jak w makiecie.
const NOW_PLAYING_SIZE = 44;
const NOW_PLAYING_MARGIN = ((1 - 1.574) / 2) * NOW_PLAYING_SIZE;

// Ekran Radio (18, 18A). Zaznaczenie = stacja zapisana w profilu.
// NOW PLAYING i korektor = to, co faktycznie gra na aucie (r z telemetrii).
export default function RadioScreen() {
  const { activeProfile, update } = useProfiles();
  const { status } = useConnection();
  const insets = useSafeAreaInsets();
  // r z ostatniej ramki tel; setState z tą samą wartością nie przerysowuje ekranu.
  const [r, setR] = useState(0);

  useEffect(() => onTelemetry((t) => setR(t.r)), []);

  // Bez połączenia ostatnie r może być nieaktualne, więc pokazujemy „—”.
  const playing = status === 'online' ? r : 0;
  const playingName = STATIONS[playing - 1];

  function save(changes: ProfileChanges) {
    if (!activeProfile) return;
    update(activeProfile.id, changes).catch((e) =>
      console.error('Nie udało się zapisać ustawień radia', e),
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Radio" />
      {activeProfile && (
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(insets.bottom, space.xl) },
          ]}
        >
          <View style={styles.panel}>
            <Label size={13}>Now playing</Label>
            <Heading size={NOW_PLAYING_SIZE} style={styles.nowPlaying}>
              {playingName ?? '—'}
            </Heading>
            <View style={styles.volume}>
              {/* To samo pole volume co na ekranie Light & sound (14). */}
              <SegmentedSlider
                label="Volume"
                segments={15}
                color={colors.muted3}
                value={activeProfile.volume}
                min={0}
                max={30}
                step={1}
                onChangeEnd={(volume) => save({ volume })}
              />
            </View>
          </View>

          <Label size={13} style={styles.stationsLabel}>
            Stations
          </Label>
          {/* Dotknięcie zapisuje stację; update() woła syncActiveProfile(),
              a ten wysyła act radio przy najbliższej ramce tel (sync.ts). */}
          <View style={styles.list}>
            <ListRow
              label="Off"
              selected={activeProfile.radio === 0}
              onPress={() => save({ radio: 0 })}
            />
            {STATIONS.map((name, i) => (
              <ListRow
                key={name}
                number={String(i + 1).padStart(2, '0')}
                label={name}
                selected={activeProfile.radio === i + 1}
                onPress={() => save({ radio: i + 1 })}
                right={playing === i + 1 ? <EqualizerIcon /> : undefined}
              />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: space.l, gap: 14 },
  panel: {
    padding: 18,
    backgroundColor: colors.surfaceHigh,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
  },
  // 12 pod NOW PLAYING jak w makiecie, plus ujemny margines wiersza.
  nowPlaying: {
    marginTop: 12 + NOW_PLAYING_MARGIN,
    marginBottom: NOW_PLAYING_MARGIN,
  },
  volume: { marginTop: 20 },
  // 14 (gap) + 6 = 20 nad STATIONS, jak w makiecie.
  stationsLabel: { marginTop: 6 },
  list: { gap: 8 },
});
