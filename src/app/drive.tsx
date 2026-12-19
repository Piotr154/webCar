import { useKeepAwake } from 'expo-keep-awake';
import { router, useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import {
  GestureDetector,
  useManualGesture,
} from 'react-native-gesture-handler';
import {
  Easing,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Heading } from '@/components/Typography';
import { DRV_INTERVAL_MS, ESTOP_HOLD_MS } from '@/config';
import {
  getPingAvg,
  getStatus,
  onTelemetry,
  send,
} from '@/connection/connection';
import { driveStep, toggleCruise, type DriveState } from '@/drive/driveStep';
import { type Pedal as PedalName } from '@/drive/pedals';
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
  const driveRef = useRef<DriveState>({ power: 0, cruise: false });
  const estopRef = useRef(false);
  const autoStopRef = useRef(false);
  const [activePedal, setActivePedal] = useState<PedalName>(null);
  const [power, setPower] = useState(0);
  const [cruise, setCruise] = useState(false);
  const [estop, setEstop] = useState(false);
  const [deflection, setDeflection] = useState(0);
  const [clock, setClock] = useState(formatClock(0));
  const [ping, setPing] = useState<number | null>(null);

  const [estopTarget, setEstopTarget] = useState(true);
  const estopProgress = useSharedValue(0);
  const estopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsubscribe = onTelemetry((t) => {
      estopRef.current = t.es === 1;
      autoStopRef.current = t.as === 1;
      if (t.es === 1) {
        pedalRef.current = null;
        setActivePedal(null);
      }
      setEstop(t.es === 1);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    return () => {
      if (estopTimerRef.current) clearTimeout(estopTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const startedAt = Date.now();
    let next = startedAt + DRV_INTERVAL_MS;
    let timer: ReturnType<typeof setTimeout>;

    function tick() {
      const drive = driveStep(driveRef.current, {
        pedal: pedalRef.current,
        estop: estopRef.current,
        autoStop: autoStopRef.current,
        offline: getStatus() === 'offline',
      });
      driveRef.current = drive;
      const g = Math.round(drive.power);
      send({ t: 'drv', g, s: steerRef.current, c: drive.cruise ? 1 : 0 });
      setPower(g);
      setCruise(drive.cruise);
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
    if (estopRef.current || pedalRef.current !== null) return;
    pedalRef.current = p;
    setActivePedal(p);
  }

  function releasePedal(p: 'FWD' | 'REV') {
    if (pedalRef.current !== p) return;
    pedalRef.current = null;
    setActivePedal(null);
  }

  function pressCruise() {
    driveRef.current = toggleCruise(driveRef.current, estopRef.current);
    setCruise(driveRef.current.cruise);
  }

  function toggleEstop() {
    if (estopRef.current) {
      send({ t: 'act', a: 'estop', on: 0 });
      return;
    }
    send({ t: 'act', a: 'estop', on: 1 });
    driveRef.current = { power: 0, cruise: false };
    setCruise(false);
  }

  const stick = useManualGesture({
    runOnJS: true,
    onTouchesDown: (e) => updateStick(e.allTouches[0].x),
    onTouchesMove: (e) => updateStick(e.allTouches[0].x),
    onTouchesUp: (e) => {
      if (e.numberOfTouches === 0) resetStick();
    },
    onTouchesCancel: () => resetStick(),
  });
  const rev = useManualGesture({
    runOnJS: true,
    onTouchesDown: () => pressPedal('REV'),
    onTouchesUp: (e) => {
      if (e.numberOfTouches === 0) releasePedal('REV');
    },
    onTouchesCancel: () => releasePedal('REV'),
  });
  const fwd = useManualGesture({
    runOnJS: true,
    onTouchesDown: () => pressPedal('FWD'),
    onTouchesUp: (e) => {
      if (e.numberOfTouches === 0) releasePedal('FWD');
    },
    onTouchesCancel: () => releasePedal('FWD'),
  });
  const cruisePress = useManualGesture({
    runOnJS: true,
    onTouchesDown: (e) => {
      if (e.numberOfTouches === 1) pressCruise();
    },
  });

  function cancelEstopHold() {
    if (estopTimerRef.current) {
      clearTimeout(estopTimerRef.current);
      estopTimerRef.current = null;
      estopProgress.value = withTiming(0, { duration: 150 });
    }
  }

  function startEstopHold() {
    if (estopTimerRef.current) return;
    setEstopTarget(!estopRef.current);
    estopProgress.value = withTiming(1, {
      duration: ESTOP_HOLD_MS,
      easing: Easing.linear,
    });
    estopTimerRef.current = setTimeout(() => {
      estopTimerRef.current = null;
      toggleEstop();
      estopProgress.value = withDelay(500, withTiming(0, { duration: 150 }));
    }, ESTOP_HOLD_MS);
  }

  const estopPress = useManualGesture({
    runOnJS: true,
    onTouchesDown: () => startEstopHold(),
    onTouchesUp: (e) => {
      if (e.numberOfTouches === 0) cancelEstopHold();
    },
    onTouchesCancel: () => cancelEstopHold(),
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
          <PowerGauge power={power} cruise={cruise} scale={scale} />
        </View>
      </View>

      <View style={[styles.side, styles.sideRight]}>
        <View style={{ width: SIDE_BUTTON_WIDTH * scale, gap: 14 * scale }}>
          <GestureDetector gesture={cruisePress}>
            <View>
              <CruiseButton
                enabled={power > 0 && !estop}
                engaged={cruise}
                scale={scale}
              />
            </View>
          </GestureDetector>
          <GestureDetector gesture={estopPress}>
            <View>
              <EStopButton
                engaged={estop}
                target={estopTarget}
                progress={estopProgress}
                scale={scale}
              />
            </View>
          </GestureDetector>
        </View>
        <View
          style={[
            styles.bottomRow,
            { gap: 12 * scale, opacity: estop ? 0.35 : 1 },
          ]}
        >
          <GestureDetector gesture={rev}>
            <View>
              <Pedal
                label="REV"
                pressed={activePedal === 'REV'}
                size="small"
                scale={scale}
              />
            </View>
          </GestureDetector>
          <GestureDetector gesture={fwd}>
            <View>
              <Pedal
                label="FWD"
                pressed={activePedal === 'FWD'}
                size="large"
                scale={scale}
              />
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
