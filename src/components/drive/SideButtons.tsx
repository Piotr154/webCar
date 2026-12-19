import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Polygon, Rect } from 'react-native-svg';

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

const AnimatedRect = Animated.createAnimatedComponent(Rect);

type EStopProps = {
  engaged: boolean;
  target: boolean;
  progress: SharedValue<number>;
  scale: number;
};

export function EStopButton({ engaged, target, progress, scale }: EStopProps) {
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
  const baseFill = engaged ? colors.danger : colors.dangerDim;
  const holdFill = target ? colors.danger : colors.dangerDim;
  const baseText = engaged ? colors.onAccent : colors.danger;
  const holdText = target ? colors.onAccent : colors.danger;
  const fillProps = useAnimatedProps(() => ({ width: w * progress.value }));
  const holdStyle = useAnimatedStyle(() => ({ width: w * progress.value }));
  const padding = 16 * scale;

  return (
    <View
      style={[
        styles.box,
        {
          height: h,
          paddingHorizontal: 16 * scale,
        },
        engaged && glow(colors.danger, 0.5, 6 * scale),
      ]}
    >
      <Svg style={StyleSheet.absoluteFill} width={w} height={h}>
        <Defs>
          <ClipPath id="estop-clip">
            <Polygon points={points} />
          </ClipPath>
        </Defs>
        <Polygon points={points} fill={baseFill} />
        <AnimatedRect
          x={0}
          y={0}
          height={h}
          fill={holdFill}
          clipPath="url(#estop-clip)"
          animatedProps={fillProps}
        />
        <Polygon
          points={points}
          fill="none"
          stroke={colors.danger}
          strokeWidth={2 * scale}
        />
      </Svg>
      <Heading size={26 * scale} color={baseText}>
        E-stop
      </Heading>
      <Animated.View style={[styles.hold, { height: h }, holdStyle]}>
        <View
          style={[
            styles.box,
            { width: w, height: h, paddingHorizontal: padding },
          ]}
        >
          <Heading size={26 * scale} color={holdText}>
            E-stop
          </Heading>
        </View>
      </Animated.View>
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
  hold: {
    position: 'absolute',
    left: 0,
    top: 0,
    overflow: 'hidden',
  },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: colors.dim,
    backgroundColor: colors.surface2,
  },
});
