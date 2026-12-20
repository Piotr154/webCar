import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Path, Polygon, Rect } from 'react-native-svg';

import { Heading } from '@/components/Typography';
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
  level: SharedValue<number>;
  scale: number;
};

export function EStopButton({ engaged, level, scale }: EStopProps) {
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
  const fillProps = useAnimatedProps(() => ({ width: w * level.value }));
  const fillStyle = useAnimatedStyle(() => ({ width: w * level.value }));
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
        <Polygon points={points} fill={colors.dangerDim} />
        <AnimatedRect
          x={0}
          y={0}
          height={h}
          fill={colors.danger}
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
      <Heading size={26 * scale} color={colors.danger}>
        E-stop
      </Heading>
      <Animated.View style={[styles.fill, { height: h }, fillStyle]}>
        <View
          style={[
            styles.box,
            { width: w, height: h, paddingHorizontal: padding },
          ]}
        >
          <Heading size={26 * scale} color={colors.onAccent}>
            E-stop
          </Heading>
        </View>
      </Animated.View>
    </View>
  );
}

type RoundProps = { icon: 'horn' | 'led'; lit: boolean; scale: number };

export function RoundButton({ icon, lit, scale }: RoundProps) {
  const size = 68 * scale;
  return (
    <View
      accessibilityLabel={icon === 'horn' ? 'Horn' : 'LED'}
      style={[
        styles.round,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2 * scale,
        },
        lit && styles.roundLit,
      ]}
    >
      {icon === 'horn' ? (
        <HornIcon lit={lit} scale={scale} />
      ) : (
        <LedIcon lit={lit} scale={scale} />
      )}
    </View>
  );
}

type IconProps = { lit: boolean; scale: number };

const ICON_STROKE = {
  fill: 'none',
  strokeWidth: 1.6,
  strokeLinecap: 'square',
  strokeLinejoin: 'miter',
} as const;

function HornIcon({ lit, scale }: IconProps) {
  const size = 40 * scale;
  const stroke = lit ? colors.accent : colors.text2;
  return (
    <Svg width={size} height={size} viewBox="-0.8 0 24 24">
      <Path
        d="M3 9.5h3.5L12 5v14l-5.5-4.5H3z"
        stroke={stroke}
        {...ICON_STROKE}
      />
      <Path
        d="M15.6 8.4l2.6-1.9M16.2 12h3.6M15.6 15.6l2.6 1.9"
        stroke={stroke}
        {...ICON_STROKE}
      />
    </Svg>
  );
}

function LedIcon({ lit, scale }: IconProps) {
  const size = 40 * scale;
  const stroke = lit ? colors.accent : colors.text2;
  return (
    <Svg width={size} height={size} viewBox="0 0.5 24 24">
      <Path
        d="M10 16.3v-.6c0-.7-.3-1.2-.8-1.6A4.4 4.4 0 1 1 14.8 14.1c-.5.4-.8.9-.8 1.6v.6"
        stroke={stroke}
        {...ICON_STROKE}
      />
      <Path d="M10 19.2h4M10.8 22.2h2.4" stroke={stroke} {...ICON_STROKE} />
      {lit && (
        <Path
          d="M12 1.6v1.8M5.4 4.4l1.3 1.3M18.6 4.4l-1.3 1.3M2.8 10.5h1.8M19.4 10.5h1.8"
          stroke={stroke}
          {...ICON_STROKE}
        />
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  fill: {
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
  roundLit: {
    borderColor: colors.accent,
    backgroundColor: colors.accentDeep,
  },
});
