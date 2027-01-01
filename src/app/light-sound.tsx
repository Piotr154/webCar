import { useFocusEffect } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ColorPicker } from '@/components/ColorPicker';
import { Dialog } from '@/components/Dialog';
import { ListRow } from '@/components/ListRow';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedSlider } from '@/components/SegmentedSlider';
import { Label } from '@/components/Typography';
import { getStatus, send } from '@/connection/connection';
import { setLed } from '@/connection/sync';
import type { ProfileChanges } from '@/db/profiles';
import { useProfiles } from '@/state/ProfileContext';
import { colors, space, underglowColors } from '@/theme';

// Dźwięki z karty SD (sekcja 4 kontekstu); numer pliku = pozycja + 1.
const HORN_SOUNDS = ['Beep', 'Tram bell', 'Airhorn', 'Duck', 'Truck', 'Siren'];

// Ekran Light & sound (14) z okienkiem NO CONNECTION (19). Autozapis bez SAVE:
// każda zmiana trafia do aktywnego profilu, a update() wysyła cfg do auta.
export default function LightSoundScreen() {
  const { activeProfile, update } = useProfiles();
  const insets = useSafeAreaInsets();
  const [noConnection, setNoConnection] = useState(false);

  // Podgląd podświetlenia: włączone, dopóki ten ekran jest na wierzchu.
  // useFocusEffect, bo ekran pod menu zostaje zamontowany — samo useEffect
  // nie wyłapie wyjścia. setLed zapamiętuje stan, więc po ponownym
  // połączeniu sync.ts sam zapali taśmę, jeśli ekran jest nadal otwarty.
  useFocusEffect(
    useCallback(() => {
      setLed(1);
      return () => setLed(0);
    }, []),
  );

  function save(changes: ProfileChanges) {
    if (!activeProfile) return;
    update(activeProfile.id, changes).catch((e) =>
      console.error('Nie udało się zapisać ustawień światła i dźwięku', e),
    );
  }

  // Wybrany dźwięk jest już w cfg.horn (autozapis), więc wystarczy samo act horn.
  function testHorn() {
    if (getStatus() === 'offline' || !send({ t: 'act', a: 'horn' })) {
      setNoConnection(true);
    }
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Light & sound" />
      {activeProfile && (
        <View style={styles.panel}>
          <Label size={13}>Underglow</Label>
          <View style={styles.colors}>
            <ColorPicker
              colors={underglowColors}
              value={activeProfile.ledColor}
              onChange={(ledColor) => save({ ledColor })}
            />
          </View>

          <View style={styles.brightness}>
            <SegmentedSlider
              label="Brightness"
              unit="%"
              segments={15}
              color={activeProfile.ledColor}
              showScale={false}
              value={activeProfile.brightness}
              min={0}
              max={100}
              step={5}
              onChangeEnd={(brightness) => save({ brightness })}
            />
          </View>

          <Label size={13} style={styles.hornLabel}>
            Horn
          </Label>
          <ScrollList>
            {HORN_SOUNDS.map((name, i) => (
              <ListRow
                key={name}
                variant="sound"
                number={String(i + 1).padStart(2, '0')}
                label={name}
                selected={activeProfile.horn === i + 1}
                onPress={() => save({ horn: i + 1 })}
              />
            ))}
          </ScrollList>

          <View style={styles.volume}>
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
      )}

      <View
        style={[
          styles.bottom,
          { paddingBottom: Math.max(insets.bottom, space.xl) },
        ]}
      >
        <PrimaryButton label="Test horn" icon="horn" onPress={testHorn} />
      </View>

      <Dialog visible={noConnection} title="No connection" marker>
        <Button
          label="Close"
          cutCorner
          onPress={() => setNoConnection(false)}
        />
      </Dialog>
    </View>
  );
}

// Lista dźwięków przewijana we własnym okienku, z paskiem przewijania jak
// w makiecie 14 (widocznym zawsze, nie tylko w trakcie przewijania jak w iOS).
// Na niższym ekranie okienko się zmniejsza, żeby TEST HORN się zmieścił.
function ScrollList({ children }: { children: ReactNode }) {
  const [viewHeight, setViewHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  const [offset, setOffset] = useState(0);

  const scrollable = contentHeight > viewHeight && viewHeight > 0;
  const thumbHeight = scrollable
    ? (viewHeight / contentHeight) * viewHeight
    : 0;
  const maxOffset = contentHeight - viewHeight;
  const thumbTop = scrollable
    ? (Math.min(Math.max(offset, 0), maxOffset) / maxOffset) *
      (viewHeight - thumbHeight)
    : 0;

  return (
    <View style={styles.listBox}>
      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(e) => setViewHeight(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContentHeight(h)}
        onScroll={(e) => setOffset(e.nativeEvent.contentOffset.y)}
      >
        {children}
      </ScrollView>
      {scrollable && (
        <View style={styles.track}>
          <View
            style={[styles.thumb, { top: thumbTop, height: thumbHeight }]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // Odstępy z makiety 14. flexShrink: na niższym ekranie panel oddaje
  // miejsce przyciskowi (kurczy się lista dźwięków).
  panel: {
    flexShrink: 1,
    marginHorizontal: space.l,
    padding: 18,
    backgroundColor: colors.surface,
  },
  colors: { marginTop: 14 },
  brightness: { marginTop: 36 },
  // 36 od toru jasności; 12 z tego daje już obszar dotyku suwaka pod torem.
  hornLabel: { marginTop: 24 },
  listBox: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    height: 232,
    flexShrink: 1,
    minHeight: 110,
  },
  list: { flex: 1 },
  listContent: { gap: 8 },
  track: { width: 4, backgroundColor: colors.segmentOff },
  thumb: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: colors.muted3,
  },
  volume: { marginTop: 36 },
  bottom: {
    marginTop: 'auto',
    paddingTop: space.l,
    paddingHorizontal: space.l,
  },
});
