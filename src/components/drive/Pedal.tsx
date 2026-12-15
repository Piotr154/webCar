import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Label } from '@/components/Typography';
import { colors } from '@/theme';

const SIZES = {
  small: { width: 88, height: 132, radius: 16 },
  large: { width: 104, height: 164, radius: 18 },
};
const DOT_STEP = 14;

function dotCenters(length: number, step: number): number[] {
  const count = Math.floor(length / step);
  const first = (length - (count - 1) * step) / 2;
  return Array.from({ length: count }, (_, i) => first + i * step);
}

type Props = {
  label: 'REV' | 'FWD';
  pressed: boolean;
  size: keyof typeof SIZES;
  scale: number;
};

export function Pedal({ label, pressed, size, scale }: Props) {
  const { width, height, radius } = SIZES[size];
  const border = (pressed ? 2 : 1.5) * scale;
  const innerWidth = width * scale - 2 * border;
  const innerHeight = height * scale - 2 * border;
  const xs = dotCenters(innerWidth, DOT_STEP * scale);
  const ys = dotCenters(innerHeight, DOT_STEP * scale);

  return (
    <View
      style={[
        styles.pedal,
        {
          width: width * scale,
          height: height * scale,
          borderRadius: radius * scale,
          borderWidth: border,
          borderColor: pressed ? colors.accent : colors.dim,
          paddingBottom: 13 * scale,
        },
        pressed && {
          transform: [{ perspective: 400 * scale }, { rotateX: '5deg' }],
        },
      ]}
    >
      <Svg
        style={StyleSheet.absoluteFill}
        width={innerWidth}
        height={innerHeight}
      >
        {ys.map((y) =>
          xs.map((x) => (
            <Circle
              key={`${x}-${y}`}
              cx={x}
              cy={y}
              r={1.6 * scale}
              fill={pressed ? colors.accent : colors.muted3}
              fillOpacity={pressed ? 0.5 : 0.4}
            />
          )),
        )}
      </Svg>
      <Label
        size={14 * scale}
        color={pressed ? colors.accent : colors.muted}
        style={{ letterSpacing: 2 * scale }}
      >
        {label}
      </Label>
    </View>
  );
}

const styles = StyleSheet.create({
  pedal: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    transformOrigin: 'bottom',
  },
});
