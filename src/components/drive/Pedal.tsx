import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';

import { Label } from '@/components/Typography';
import { colors } from '@/theme';

const SIZES = {
  small: { width: 88, height: 132, radius: 16 },
  large: { width: 104, height: 164, radius: 18 },
};

type Props = {
  label: 'REV' | 'FWD';
  lit: boolean;
  size: keyof typeof SIZES;
  scale: number;
};

export function Pedal({ label, lit, size, scale }: Props) {
  const { width, height, radius } = SIZES[size];
  const dot = lit ? colors.accent : colors.muted3;
  const patternId = `dots-${label}`;

  return (
    <View
      style={[
        styles.pedal,
        {
          width: width * scale,
          height: height * scale,
          borderRadius: radius * scale,
          borderWidth: (lit ? 2 : 1.5) * scale,
          borderColor: lit ? colors.accent : colors.dim,
          paddingBottom: 13 * scale,
        },
      ]}
    >
      <Svg style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id={patternId}
            width={14 * scale}
            height={14 * scale}
            patternUnits="userSpaceOnUse"
          >
            <Circle
              cx={7 * scale}
              cy={7 * scale}
              r={1.6 * scale}
              fill={dot}
              fillOpacity={lit ? 0.5 : 0.4}
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </Svg>
      <Label
        size={14 * scale}
        color={lit ? colors.accent : colors.muted}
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
  },
});
