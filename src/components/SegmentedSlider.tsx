import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';

import { Heading, Label, Mono } from '@/components/Typography';
import { colors } from '@/theme';

const SLIDE_SLOP = 8;

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  // Wołane raz, po puszczeniu palca (sekcja 7 kontekstu) — nie przy każdym ruchu.
  onChangeEnd: (value: number) => void;
  unit?: string; // '%' albo 'cm' za wartością
  maxLabel?: string; // napis pod prawym końcem, np. '100 cm'; domyślnie max
  segments?: number; // 20 na 13, 15 na 14 i 18
  color?: string; // kolor zapalonych segmentów (i wartości przy size="large")
  size?: 'large' | 'normal'; // large — 13 (wartość 42), normal — 14 i 18 (34)
  showScale?: boolean; // podziałka min / max pod torem; BRIGHTNESS z 14 jej nie ma
};

function clamp(n: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, n));
}

// Wartość z pozycji palca: proporcja szerokości → zaokrąglenie do kroku.
function valueAt(
  x: number,
  width: number,
  min: number,
  max: number,
  step: number,
) {
  const ratio = width > 0 ? clamp(x / width, 0, 1) : 0;
  const stepped = Math.round((ratio * (max - min)) / step) * step + min;
  return clamp(stepped, min, max);
}

export function SegmentedSlider({
  label,
  value,
  min,
  max,
  step,
  onChangeEnd,
  unit,
  maxLabel,
  segments = 20,
  color = colors.accent,
  size = 'normal',
  showScale = true,
}: Props) {
  // shown — wartość na ekranie. W trakcie przesuwania zmienia się tylko lokalnie;
  // po puszczeniu zostaje, dopóki rodzic nie poda nowego value (zapis jest async).
  const [shown, setShown] = useState(value);
  // Wartość spod palca; null, gdy nikt nie przesuwa.
  const dragValue = useRef<number | null>(null);
  const trackWidth = useRef(0);

  useEffect(() => {
    if (dragValue.current === null) setShown(value);
  }, [value]);

  function drag(x: number) {
    dragValue.current = valueAt(x, trackWidth.current, min, max, step);
    setShown(dragValue.current);
  }

  function finish() {
    const final = dragValue.current;
    dragValue.current = null;
    if (final !== null && final !== value) onChangeEnd(final);
  }

  function cancel() {
    dragValue.current = null;
    setShown(value);
  }

  // Dostępność (VoiceOver): przesuwanie w górę/dół zmienia o jeden krok.
  function stepBy(delta: number) {
    const next = clamp(shown + delta, min, max);
    if (next !== shown) {
      setShown(next);
      onChangeEnd(next);
    }
  }

  const pan = usePanGesture({
    runOnJS: true,
    activeOffsetX: [-SLIDE_SLOP, SLIDE_SLOP],
    failOffsetY: [-SLIDE_SLOP, SLIDE_SLOP],
    onActivate: (e) => drag(e.x),
    onUpdate: (e) => drag(e.x),
    onDeactivate: (e) => (e.canceled ? cancel() : finish()),
  });
  const tap = useTapGesture({
    runOnJS: true,
    onActivate: (e) => {
      drag(e.x);
      finish();
    },
  });
  const gesture = useCompetingGestures(pan, tap);

  const lit = Math.round(((shown - min) / (max - min)) * segments);
  const large = size === 'large';
  const valueSize = large ? 42 : 34;

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: shown }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) =>
        stepBy(e.nativeEvent.actionName === 'increment' ? step : -step)
      }
    >
      <View style={styles.header}>
        <Label size={13}>{label}</Label>
        <Heading size={valueSize} color={large ? color : colors.text2}>
          {shown}
          {unit && (
            <Text style={{ fontSize: Math.round(valueSize * 0.46) }}>
              {unit}
            </Text>
          )}
        </Heading>
      </View>
      {/* Pionowy padding powiększa obszar dotyku ponad 18 px wysokości toru. */}
      <GestureDetector gesture={gesture}>
        <View
          style={styles.touchArea}
          onLayout={(e) => {
            trackWidth.current = e.nativeEvent.layout.width;
          }}
        >
          <View style={styles.track} pointerEvents="none">
            {Array.from({ length: segments }, (_, i) => (
              <View
                key={i}
                style={[
                  styles.segment,
                  { backgroundColor: i < lit ? color : colors.segmentOff },
                ]}
              />
            ))}
          </View>
        </View>
      </GestureDetector>
      {showScale && (
        <View style={styles.scale}>
          <Mono size={12} color={colors.muted2}>
            {min}
          </Mono>
          <Mono size={12} color={colors.muted2}>
            {maxLabel ?? max}
          </Mono>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  // 12 nad torem jak w makiecie; pod torem 12 − 3 = 9 do podziałki.
  touchArea: { paddingVertical: 12 },
  track: { flexDirection: 'row', gap: 3 },
  segment: { flex: 1, height: 18 },
  scale: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -3,
  },
});
