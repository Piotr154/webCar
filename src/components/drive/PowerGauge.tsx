import { StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { Heading, Label } from '@/components/Typography';
import { colors } from '@/theme';

const TICKS = 31;
const CX = 100;
const CY = 104;
const INNER = 70;
const OUTER = 88;
const ZOOM = 1.18;
const HEADING_FONT_LINE_HEIGHT = 1.574;

function lineBox(size: number, lineHeight: number) {
  return {
    marginVertical: ((lineHeight - HEADING_FONT_LINE_HEIGHT) / 2) * size,
  };
}

const LINES = Array.from({ length: TICKS }, (_, i) => {
  const angle = Math.PI - (i * Math.PI) / (TICKS - 1);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x1: CX + INNER * cos,
    y1: CY - INNER * sin,
    x2: CX + OUTER * cos,
    y2: CY - OUTER * sin,
  };
});

type Props = {
  power: number;
  cruise: boolean;
  scale: number;
};

export function PowerGauge({ power, cruise, scale }: Props) {
  const gaugeScale = scale * ZOOM;
  const percent = Math.abs(power);
  const lit = Math.ceil((percent / 100) * TICKS);
  const numberSize = 58 * gaugeScale;
  const unitSize = 19 * gaugeScale;

  return (
    <View style={{ width: 200 * gaugeScale, height: 112 * gaugeScale }}>
      <Svg
        width={200 * gaugeScale}
        height={112 * gaugeScale}
        viewBox="0 0 200 112"
      >
        {LINES.map((l, i) => (
          <Line
            key={i}
            {...l}
            stroke={i < lit ? colors.accent : colors.segmentOff}
            strokeWidth={5}
          />
        ))}
      </Svg>
      <View
        style={[styles.center, { top: 46 * gaugeScale, gap: 6 * gaugeScale }]}
      >
        <Label
          size={12 * gaugeScale}
          color={colors.accent}
          style={{ letterSpacing: 2.2 * gaugeScale }}
        >
          {cruise ? 'Cruise' : 'Power'}
        </Label>
        <View style={[styles.value, { gap: 5 * gaugeScale }]}>
          <Heading size={numberSize} style={lineBox(numberSize, 0.82)}>
            {percent}
          </Heading>
          <Heading
            size={unitSize}
            color={colors.accent}
            style={[lineBox(unitSize, 1), { paddingBottom: 6 * gaugeScale }]}
          >
            %
          </Heading>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  value: { flexDirection: 'row', alignItems: 'flex-end' },
});
