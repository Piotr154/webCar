import { useKeepAwake } from 'expo-keep-awake';
import { router, useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import {
  AppState,
  StyleSheet,
  useWindowDimensions,
  View,
  type AppStateStatus,
} from 'react-native';
import {
  GestureDetector,
  useManualGesture,
} from 'react-native-gesture-handler';
import {
  Easing,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { Heading } from '@/components/Typography';
import {
  DRV_INTERVAL_MS,
  ESTOP_HOLD_MS,
  LOST_DIALOG_DELAY_MS,
  PING_DISPLAY_MS,
} from '@/config';
import {
  getPingAvg,
  getStatus,
  onStatusChange,
  onTelemetry,
  retryNow,
  send,
  type ConnStatus,
} from '@/connection/connection';
import { setLed } from '@/connection/sync';
import { driveStep, toggleCruise, type DriveState } from '@/drive/driveStep';
import { isBrakePress, type Pedal as PedalName } from '@/drive/pedals';
import { stickToSteer } from '@/drive/steering';
import { DriveMenu } from '@/components/drive/DriveMenu';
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
  const brakeRef = useRef(false);
  const steerRef = useRef(0);
  const driveRef = useRef<DriveState>({ power: 0, cruise: false });
  const estopRef = useRef(false);
  const autoStopRef = useRef(false);
  const ledRef = useRef(false);
  const menuRef = useRef(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [offline, setOffline] = useState(() => getStatus() === 'offline');
  const [inBackground, setInBackground] = useState(false);
  const [lostDialog, setLostDialog] = useState(false);
  const [activePedal, setActivePedal] = useState<PedalName>(null);
  const [hornPressed, setHornPressed] = useState(false);
  const [ledOn, setLedOn] = useState(false);
  const [power, setPower] = useState(0);
  const [cruise, setCruise] = useState(false);
  const [estop, setEstop] = useState(false);
  const [deflection, setDeflection] = useState(0);
  const [clock, setClock] = useState(formatClock(0));
  const [ping, setPing] = useState<number | null>(null);

  const estopLevel = useSharedValue(0);
  const estopHoldRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const estopPendingRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const estopTargetRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onTelemetry((t) => {
      const es = t.es === 1;
      if (estopPendingRef.current && es === estopTargetRef.current) {
        clearTimeout(estopPendingRef.current);
        estopPendingRef.current = null;
      }
      if (
        es !== estopRef.current &&
        !estopHoldRef.current &&
        !estopPendingRef.current
      ) {
        estopLevel.set(withTiming(es ? 1 : 0, { duration: 150 }));
      }
      estopRef.current = es;
      autoStopRef.current = t.as === 1;
      if (t.es === 1 || (t.as === 1 && pedalRef.current === 'FWD')) {
        pedalRef.current = null;
        setActivePedal(null);
      }
      setEstop(t.es === 1);
    });
    return unsubscribe;
  }, [estopLevel]);

  useEffect(() => {
    return () => {
      if (estopHoldRef.current) clearTimeout(estopHoldRef.current);
      if (estopPendingRef.current) clearTimeout(estopPendingRef.current);
    };
  }, []);

  useEffect(() => {
    const startedAt = Date.now();
    let next = startedAt + DRV_INTERVAL_MS;
    let pingShownAt = 0;
    let timer: ReturnType<typeof setTimeout>;

    function tick() {
      const drive = driveStep(driveRef.current, {
        pedal:
          pedalRef.current && brakeRef.current ? 'BRAKE' : pedalRef.current,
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
      if (Date.now() - pingShownAt >= PING_DISPLAY_MS) {
        pingShownAt = Date.now();
        setPing(getPingAvg());
      }
      next = Math.max(next + DRV_INTERVAL_MS, Date.now());
      timer = setTimeout(tick, next - Date.now());
    }

    setLed(0);
    timer = setTimeout(tick, DRV_INTERVAL_MS);
    return () => {
      clearTimeout(timer);
      send({ t: 'drv', g: 0, s: 0, c: 0 });
      setLed(0);
    };
  }, []);

  function controlsLocked() {
    return menuRef.current || getStatus() === 'offline';
  }

  function updateStick(x: number) {
    if (controlsLocked()) return;
    const dx = x - stickRadius;
    steerRef.current = stickToSteer(dx, stickRadius);
    setDeflection(Math.max(-1, Math.min(1, dx / stickRadius)));
  }

  function resetStick() {
    steerRef.current = 0;
    setDeflection(0);
  }

  function pressPedal(p: 'FWD' | 'REV') {
    if (controlsLocked() || estopRef.current || pedalRef.current !== null)
      return;
    pedalRef.current = p;
    brakeRef.current = isBrakePress(p, driveRef.current.power);
    setActivePedal(p);
    driveRef.current = { ...driveRef.current, cruise: false };
    setCruise(false);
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

  function toggleLed() {
    ledRef.current = !ledRef.current;
    setLedOn(ledRef.current);
    setLed(ledRef.current ? 1 : 0);
  }

  function sendEstop(on: boolean) {
    send({ t: 'act', a: 'estop', on: on ? 1 : 0 });
    if (!on) return;
    pedalRef.current = null;
    setActivePedal(null);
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
  const hornPress = useManualGesture({
    runOnJS: true,
    onTouchesDown: (e) => {
      if (e.numberOfTouches !== 1) return;
      send({ t: 'act', a: 'horn' });
      setHornPressed(true);
    },
    onTouchesUp: (e) => {
      if (e.numberOfTouches === 0) setHornPressed(false);
    },
    onTouchesCancel: () => setHornPressed(false),
  });
  const ledPress = useManualGesture({
    runOnJS: true,
    onTouchesDown: (e) => {
      if (e.numberOfTouches === 1) toggleLed();
    },
  });

  function showEstop(on: boolean) {
    estopLevel.set(withTiming(on ? 1 : 0, { duration: 150 }));
  }

  function cancelEstopHold() {
    if (!estopHoldRef.current) return;
    clearTimeout(estopHoldRef.current);
    estopHoldRef.current = null;
    showEstop(estopRef.current);
  }

  function startEstopHold() {
    if (estopHoldRef.current || estopPendingRef.current) return;
    const on = !estopRef.current;
    estopLevel.set(
      withSequence(
        withTiming(on ? 0 : 1, { duration: 0 }),
        withTiming(on ? 1 : 0, {
          duration: ESTOP_HOLD_MS,
          easing: Easing.linear,
        }),
      ),
    );
    estopHoldRef.current = setTimeout(() => {
      estopHoldRef.current = null;
      estopTargetRef.current = on;
      sendEstop(on);
      estopPendingRef.current = setTimeout(() => {
        estopPendingRef.current = null;
        showEstop(estopRef.current);
      }, 500);
    }, ESTOP_HOLD_MS);
  }

  function releaseControls() {
    cancelEstopHold();
    pedalRef.current = null;
    setActivePedal(null);
    resetStick();
    driveRef.current = { power: 0, cruise: false };
    setCruise(false);
  }

  const handleStatus = useEffectEvent((status: ConnStatus) => {
    setOffline(status === 'offline');
    if (status === 'offline') releaseControls();
    else setLostDialog(false);
  });

  useEffect(() => onStatusChange((status) => handleStatus(status)), []);

  const handleAppState = useEffectEvent((next: AppStateStatus) => {
    setInBackground(next === 'background');
    if (next !== 'active') releaseControls();
  });

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) =>
      handleAppState(next),
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!offline || inBackground) return;
    const timer = setTimeout(() => setLostDialog(true), LOST_DIALOG_DELAY_MS);
    return () => clearTimeout(timer);
  }, [offline, inBackground]);

  function openMenu() {
    menuRef.current = true;
    setMenuOpen(true);
    releaseControls();
  }

  function closeMenu() {
    menuRef.current = false;
    setMenuOpen(false);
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
            onMenu={openMenu}
            scale={scale}
          />
          <LinkTile
            bars={offline ? 0 : bars}
            ping={offline ? null : ping}
            scale={scale}
          />
        </View>
        <View style={[styles.bottomRow, { gap: 12 * scale }]}>
          <GestureDetector gesture={stick}>
            <View>
              <Stick deflection={deflection} scale={scale} />
            </View>
          </GestureDetector>
          <View style={{ gap: 10 * scale }}>
            <GestureDetector gesture={hornPress}>
              <View>
                <RoundButton icon="horn" lit={hornPressed} scale={scale} />
              </View>
            </GestureDetector>
            <GestureDetector gesture={ledPress}>
              <View>
                <RoundButton icon="led" lit={ledOn} scale={scale} />
              </View>
            </GestureDetector>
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
              <EStopButton engaged={estop} level={estopLevel} scale={scale} />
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

      {menuOpen && (
        <DriveMenu onClose={closeMenu} leftInset={insets.left} scale={scale} />
      )}
      <Dialog
        visible={lostDialog}
        title="Connection lost"
        titleSize={34}
        marker
      >
        <Button
          label="Quit"
          pressRetentionOffset={1000}
          onPress={() => router.back()}
        />
        <Button
          label="Retry"
          variant="danger"
          pressRetentionOffset={1000}
          onPress={retryNow}
        />
      </Dialog>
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
