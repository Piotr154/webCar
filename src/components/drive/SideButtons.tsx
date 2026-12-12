import { StyleSheet, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { Heading, Label } from '@/components/Typography';
import { colors } from '@/theme';

export const SIDE_BUTTON_WIDTH = 128;

type CruiseProps = { enabled: boolean; scale: number };

export function CruiseButton({ enabled, scale }: CruiseProps) {
  return (
    <View
      style={[
        styles.box,
        {
          height: 60 * scale,
          paddingHorizontal: 16 * scale,
          borderWidth: 2 * scale,
          borderColor: enabled ? colors.accent : colors.borderSoft,
          backgroundColor: enabled ? colors.surface : colors.surfaceLow,
        },
      ]}
    >
      <Heading size={26 * scale} color={enabled ? colors.accent : colors.dim}>
        Cruise
      </Heading>
    </View>
  );
}

type ScaleProps = { scale: number };

export function EStopButton({ scale }: ScaleProps) {
  const w = SIDE_BUTTON_WIDTH * scale;
  const h = 72 * scale;
  const cut = 14 * scale;
  const b = 1 * scale;
  const points = [
    `${b},${b}`,
    `${w - b},${b}`,
    `${w - b},${h - b}`,
    `${cut},${h - b}`,
    `${b},${h - cut}`,
  ].join(' ');

  return (
    <View style={[styles.box, { height: h, paddingHorizontal: 16 * scale }]}>
      <Svg style={StyleSheet.absoluteFill} width={w} height={h}>
        <Polygon
          points={points}
          fill={colors.dangerDim}
          stroke={colors.danger}
          strokeWidth={2 * scale}
        />
      </Svg>
      <Heading size={26 * scale} color={colors.danger}>
        E-stop
      </Heading>
    </View>
  );
}

type RoundProps = { label: string; scale: number };

export function RoundButton({ label, scale }: RoundProps) {
  const size = 68 * scale;
  return (
    <View
      style={[
        styles.round,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2 * scale,
        },
      ]}
    >
      <Label
        size={14 * scale}
        color={colors.text2}
        style={{ letterSpacing: 1.7 * scale }}
      >
        {label}
      </Label>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: colors.dim,
    backgroundColor: colors.surface2,
  },
});
