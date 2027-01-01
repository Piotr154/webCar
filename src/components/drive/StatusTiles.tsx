import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  useManualGesture,
} from 'react-native-gesture-handler';

import { CutCornerView } from '@/components/CutCornerView';
import { SignalBars } from '@/components/SignalBars';
import { Heading, Label } from '@/components/Typography';
import { pingColor } from '@/connection/linkQuality';
import { colors } from '@/theme';

type DriverTileProps = {
  name: string;
  time: string;
  onMenu: () => void;
  scale: number;
};

export function DriverTile({ name, time, onMenu, scale }: DriverTileProps) {
  const [pressed, setPressed] = useState(false);
  const menu = useManualGesture({
    runOnJS: true,
    onTouchesDown: () => setPressed(true),
    onTouchesUp: (e) => {
      if (e.numberOfTouches > 0) return;
      setPressed(false);
      onMenu();
    },
    onTouchesCancel: () => setPressed(false),
  });

  return (
    <View style={[styles.driver, { borderLeftWidth: 4 * scale }]}>
      <GestureDetector gesture={menu}>
        <View
          accessibilityRole="button"
          accessibilityLabel="Menu"
          style={[
            styles.menu,
            {
              width: 54 * scale,
              gap: 5 * scale,
              borderRightWidth: 1.5 * scale,
            },
            pressed && styles.pressed,
          ]}
        >
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[styles.menuBar, { width: 20 * scale, height: 3 * scale }]}
            />
          ))}
        </View>
      </GestureDetector>
      <View
        style={{
          paddingTop: 10 * scale,
          paddingRight: 26 * scale,
          paddingBottom: 12 * scale,
          paddingLeft: 14 * scale,
        }}
      >
        <Heading size={26 * scale}>{name}</Heading>
        <Label
          size={12 * scale}
          style={{ letterSpacing: 1.2 * scale, marginTop: 6 * scale }}
        >
          {time}
        </Label>
      </View>
    </View>
  );
}

type LinkTileProps = {
  bars: number;
  ping: number | null;
  scale: number;
};

export function LinkTile({ bars, ping, scale }: LinkTileProps) {
  const weak = bars <= 1;
  const lost = bars === 0;
  return (
    <CutCornerView
      cut={14 * scale}
      fill={lost ? colors.dangerDim : colors.surface}
      style={styles.link}
    >
      <View
        style={[
          { width: 4 * scale },
          { backgroundColor: weak ? colors.danger : colors.accent },
        ]}
      />
      <View
        style={[
          styles.linkBody,
          {
            gap: 14 * scale,
            paddingVertical: 12 * scale,
            paddingLeft: 16 * scale,
            paddingRight: 26 * scale,
          },
        ]}
      >
        <SignalBars
          level={bars}
          size="large"
          scale={scale}
          color={weak ? colors.danger : colors.accent}
          offColor={lost ? colors.dangerOff : colors.disabled}
        />
        <Heading size={32 * scale} color={pingColor(bars)}>
          {ping === null ? '— ms' : `${ping} ms`}
        </Heading>
      </View>
    </CutCornerView>
  );
}

const styles = StyleSheet.create({
  driver: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderLeftColor: colors.accent,
  },
  menu: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRightColor: colors.segmentOff,
  },
  menuBar: { backgroundColor: colors.text2 },
  pressed: { opacity: 0.6 },
  link: { flexDirection: 'row' },
  linkBody: { flexDirection: 'row', alignItems: 'center' },
});
