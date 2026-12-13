import { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';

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
}: Props) {
  // shown — wartość na ekranie. W trakcie przesuwania zmienia się tylko lokalnie;
  // po puszczeniu zostaje, dopóki rodzic nie poda nowego value (zapis jest async).
  const [shown, setShown] = useState(value);
  // Wartość spod palca; null, gdy nikt nie przesuwa.
  const dragValue = useRef<number | null>(null);
  const trackLeft = useRef(0);
  const trackWidth = useRef(0);
  const touchStart = useRef({ x: 0, y: 0 });
  const sliding = useRef(false);

  useEffect(() => {
    if (dragValue.current === null) setShown(value);
  }, [value]);

  function move(e: GestureResponderEvent) {
    const { pageX, pageY } = e.nativeEvent;
    const dx = Math.abs(pageX - touchStart.current.x);
    const dy = Math.abs(pageY - touchStart.current.y);
    if (dx > SLIDE_SLOP && dx > dy) sliding.current = true;
    const x = pageX - trackLeft.current;
    const next = valueAt(x, trackWidth.current, min, max, step);
    dragValue.current = next;
    setShown(next);
  }

  function start(e: GestureResponderEvent) {
    // Lewy brzeg toru na ekranie liczymy przy każdym dotknięciu
    // (segmenty mają pointerEvents="none", więc locationX liczy się od toru).
    trackLeft.current = e.nativeEvent.pageX - e.nativeEvent.locationX;
    touchStart.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
    sliding.current = false;
    move(e);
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
      <View
        style={styles.touchArea}
        onLayout={(e) => {
          trackWidth.current = e.nativeEvent.layout.width;
        }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        // Przewijanie może przejąć gest, dopóki palec nie ruszył w poziomie.
        onResponderTerminationRequest={() => !sliding.current}
        onResponderGrant={start}
        onResponderMove={move}
        onResponderRelease={finish}
        onResponderTerminate={cancel}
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
      <View style={styles.scale}>
        <Mono size={12} color={colors.muted2}>
          {min}
        </Mono>
        <Mono size={12} color={colors.muted2}>
          {maxLabel ?? max}
        </Mono>
      </View>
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
