import { StyleSheet, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { Heading, Label } from '@/components/Typography';
import { colors } from '@/theme';

export const SIDE_BUTTON_WIDTH = 128;

function glow(color: string, opacity: number, radius: number) {
  return {
    shadowColor: color,
    shadowOpacity: opacity,
    shadowRadius: radius,
    shadowOffset: { width: 0, height: 0 },
  };
}

type CruiseProps = { enabled: boolean; engaged: boolean; scale: number };

export function CruiseButton({ enabled, engaged, scale }: CruiseProps) {
  const look = engaged
    ? {
        border: colors.accent,
        background: colors.accent,
        text: colors.onAccent,
      }
    : enabled
      ? {
          border: colors.accent,
          background: colors.surface,
          text: colors.accent,
        }
      : {
          border: colors.borderSoft,
          background: colors.surfaceLow,
          text: colors.dim,
        };

  return (
    <View
      style={[
        styles.box,
        {
          height: 60 * scale,
          paddingHorizontal: 16 * scale,
          borderWidth: 2 * scale,
          borderColor: look.border,
          backgroundColor: look.background,
        },
        engaged && glow(colors.accent, 0.35, 7 * scale),
      ]}
    >
      <Heading size={26 * scale} color={look.text}>
        Cruise
      </Heading>
    </View>
  );
}

type EStopProps = { engaged: boolean; scale: number };

export function EStopButton({ engaged, scale }: EStopProps) {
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
    <View
      style={[
        styles.box,
        {
          height: h,
          paddingLeft: 16 * scale,
          paddingRight: (engaged ? 10 : 16) * scale,
        },
        engaged && glow(colors.danger, 0.5, 6 * scale),
      ]}
    >
      <Svg style={StyleSheet.absoluteFill} width={w} height={h}>
        <Polygon
          points={points}
          fill={engaged ? colors.danger : colors.dangerDim}
          stroke={colors.danger}
          strokeWidth={2 * scale}
        />
      </Svg>
      <Heading
        size={26 * scale}
        color={engaged ? colors.onAccent : colors.danger}
      >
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
