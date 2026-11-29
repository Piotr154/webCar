import { useKeepAwake } from 'expo-keep-awake';
import { router, useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

import { DRV_INTERVAL_MS } from '@/config';
import { send } from '@/connection/connection';
import { nextPower, type Pedal } from '@/drive/pedals';
import { stickToSteer } from '@/drive/steering';
import { colors } from '@/theme';

const STICK_RADIUS = 100;
const KNOB_SIZE = 60;

export default function DriveScreen() {
  useKeepAwake();
  useFocusEffect(
    useCallback(() => {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.LANDSCAPE_RIGHT,
      );
      return () => {
        ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.PORTRAIT_UP,
        );
      };
    }, []),
  );

  const pedalRef = useRef<Pedal>(null);
  const steerRef = useRef(0);
  const powerRef = useRef(0);
  const [shown, setShown] = useState({ g: 0, s: 0 });
  const [knobX, setKnobX] = useState(0);

  useEffect(() => {
    let next = Date.now() + DRV_INTERVAL_MS;
    let timer: ReturnType<typeof setTimeout>;

    function tick() {
      powerRef.current = nextPower(powerRef.current, pedalRef.current);
      const g = Math.round(powerRef.current);
      send({ t: 'drv', g, s: steerRef.current, c: 0 });
      setShown({ g, s: steerRef.current });
      next = Math.max(next + DRV_INTERVAL_MS, Date.now());
      timer = setTimeout(tick, next - Date.now());
    }

    timer = setTimeout(tick, DRV_INTERVAL_MS);
    return () => {
      clearTimeout(timer);
      send({ t: 'drv', g: 0, s: 0, c: 0 });
    };
  }, []);

  function updateStick(x: number) {
    const dx = x - STICK_RADIUS;
    steerRef.current = stickToSteer(dx, STICK_RADIUS);
    setKnobX(Math.max(-STICK_RADIUS, Math.min(STICK_RADIUS, dx)));
  }

  function resetStick() {
    steerRef.current = 0;
    setKnobX(0);
  }

  function pressPedal(p: 'FWD' | 'REV') {
    if (pedalRef.current === null) pedalRef.current = p;
  }

  function releasePedal(p: 'FWD' | 'REV') {
    if (pedalRef.current === p) pedalRef.current = null;
  }

  const stick = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    onBegin: (e) => updateStick(e.x),
    onUpdate: (e) => updateStick(e.x),
    onFinalize: () => resetStick(),
  });
  const rev = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    onBegin: () => pressPedal('REV'),
    onFinalize: () => releasePedal('REV'),
  });
  const fwd = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    onBegin: () => pressPedal('FWD'),
    onFinalize: () => releasePedal('FWD'),
  });

  return (
    <View style={styles.screen}>
      <GestureDetector gesture={stick}>
        <View style={styles.stick}>
          <View style={[styles.knob, { transform: [{ translateX: knobX }] }]} />
        </View>
      </GestureDetector>

      <View style={styles.center}>
        <Text style={styles.value}>{shown.g}%</Text>
        <Text style={styles.value}>S {shown.s}</Text>
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>‹ WSTECZ</Text>
        </Pressable>
      </View>

      <View style={styles.pedals}>
        <GestureDetector gesture={rev}>
          <View style={styles.pedal}>
            <Text style={styles.pedalText}>REV</Text>
          </View>
        </GestureDetector>
        <GestureDetector gesture={fwd}>
          <View style={styles.pedal}>
            <Text style={styles.pedalText}>FWD</Text>
          </View>
        </GestureDetector>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 48,
    backgroundColor: colors.background,
  },
  stick: {
    width: STICK_RADIUS * 2,
    height: STICK_RADIUS * 2,
    borderRadius: STICK_RADIUS,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  knob: {
    width: KNOB_SIZE,
    height: KNOB_SIZE,
    borderRadius: KNOB_SIZE / 2,
    backgroundColor: colors.accent,
  },
  center: { alignItems: 'center' },
  value: { color: colors.text, fontSize: 40, fontWeight: '700' },
  back: { marginTop: 24, padding: 12 },
  backText: { color: colors.muted, fontSize: 16 },
  pedals: { flexDirection: 'row', gap: 24 },
  pedal: {
    width: 110,
    height: 180,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pedalText: { color: colors.text, fontSize: 24, fontWeight: '700' },
});
