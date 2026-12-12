import { useKeepAwake } from 'expo-keep-awake';
import { router, useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Heading } from '@/components/Typography';
import { DRV_INTERVAL_MS } from '@/config';
import { getPingAvg, send } from '@/connection/connection';
import { nextPower, type Pedal as PedalName } from '@/drive/pedals';
import { stickToSteer } from '@/drive/steering';
import { Pedal } from '@/components/drive/Pedal';
import { PowerGauge } from '@/components/drive/PowerGauge';
import {
  CruiseButton,
  EStopButton,
  RoundButton,
  SIDE_BUTTON_WIDTH,
} from '@/components/drive/SideButtons';
import { DriverTile, LinkTile } from '@/components/drive/StatusTiles';
import { STICK_SIZE, Stick } from '@/components/drive/Stick';
import { useConnection } from '@/state/ConnectionContext';
import { useProfiles } from '@/state/ProfileContext';
import { colors } from '@/theme';

const MOCKUP_WIDTH = 812;
const MOCKUP_HEIGHT = 440;

function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000);
  const min = String(Math.floor(total / 60)).padStart(2, '0');
  const sec = String(total % 60).padStart(2, '0');
  return `${min}:${sec}`;
}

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

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(
    (width - insets.left - insets.right) / MOCKUP_WIDTH,
    height / MOCKUP_HEIGHT,
  );
  const stickRadius = (STICK_SIZE / 2) * scale;
  const { activeProfile } = useProfiles();
  const { bars } = useConnection();

  const pedalRef = useRef<PedalName>(null);
  const steerRef = useRef(0);
  const powerRef = useRef(0);
  const [power, setPower] = useState(0);
  const [deflection, setDeflection] = useState(0);
  const [clock, setClock] = useState(formatClock(0));
  const [ping, setPing] = useState<number | null>(null);

  useEffect(() => {
    const startedAt = Date.now();
    let next = startedAt + DRV_INTERVAL_MS;
    let timer: ReturnType<typeof setTimeout>;

    function tick() {
      powerRef.current = nextPower(powerRef.current, pedalRef.current);
      const g = Math.round(powerRef.current);
      send({ t: 'drv', g, s: steerRef.current, c: 0 });
      setPower(g);
      setClock(formatClock(Date.now() - startedAt));
      setPing(getPingAvg());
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
    const dx = x - stickRadius;
    steerRef.current = stickToSteer(dx, stickRadius);
    setDeflection(Math.max(-1, Math.min(1, dx / stickRadius)));
  }

  function resetStick() {
    steerRef.current = 0;
    setDeflection(0);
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
    <View
      style={[
        styles.screen,
        {
          paddingLeft: insets.left + 20 * scale,
          paddingRight: insets.right + 20 * scale,
          paddingVertical: 16 * scale,
          gap: 16 * scale,
        },
      ]}
    >
      <View style={styles.side}>
        <View style={{ gap: 8 * scale }}>
          <DriverTile
            name={activeProfile?.name ?? ''}
            time={clock}
            onMenu={() => router.back()}
            scale={scale}
          />
          <LinkTile bars={bars} ping={ping} scale={scale} />
        </View>
        <View style={[styles.bottomRow, { gap: 12 * scale }]}>
          <GestureDetector gesture={stick}>
            <View>
              <Stick deflection={deflection} scale={scale} />
            </View>
          </GestureDetector>
          <View style={{ gap: 10 * scale }}>
            <RoundButton label="Horn" scale={scale} />
            <RoundButton label="Led" scale={scale} />
          </View>
        </View>
      </View>

      <View style={{ width: 300 * scale, gap: 12 * scale }}>
        <View
          style={[
            styles.camera,
            { borderWidth: 1.5 * scale, borderRadius: 6 * scale },
          ]}
        >
          <Heading size={34 * scale} color={colors.dim}>
            Camera off
          </Heading>
        </View>
        <View style={[styles.gauge, { height: 164 * scale }]}>
          <PowerGauge power={power} scale={scale} />
        </View>
      </View>

      <View style={[styles.side, styles.sideRight]}>
        <View style={{ width: SIDE_BUTTON_WIDTH * scale, gap: 14 * scale }}>
          <CruiseButton enabled={power > 0} scale={scale} />
          <EStopButton scale={scale} />
        </View>
        <View style={[styles.bottomRow, { gap: 12 * scale }]}>
          <GestureDetector gesture={rev}>
            <View>
              <Pedal label="REV" lit={power < 0} size="small" scale={scale} />
            </View>
          </GestureDetector>
          <GestureDetector gesture={fwd}>
            <View>
              <Pedal label="FWD" lit={power > 0} size="large" scale={scale} />
            </View>
          </GestureDetector>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.background,
  },
  side: { flex: 1, justifyContent: 'space-between', alignItems: 'flex-start' },
  sideRight: { alignItems: 'flex-end' },
  bottomRow: { flexDirection: 'row', alignItems: 'flex-end' },
  camera: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderStyle: 'dashed',
    borderColor: colors.segmentOff,
  },
  gauge: { justifyContent: 'flex-end', alignItems: 'center' },
});
