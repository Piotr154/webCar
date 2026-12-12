import { View } from 'react-native';

import { colors } from '@/theme';

export const STICK_SIZE = 144;
const BORDER = 4;
const KNOB = 52;
const TRAVEL = STICK_SIZE / 2 - BORDER - KNOB / 2;

type Props = {
  deflection: number;
  scale: number;
};

export function Stick({ deflection, scale }: Props) {
  const size = STICK_SIZE * scale;
  const knob = KNOB * scale;
  const center = (size - knob) / 2 - BORDER * scale;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: BORDER * scale,
        borderColor: colors.placeholder,
      }}
    >
      {deflection !== 0 && (
        <View
          style={{
            position: 'absolute',
            left: center,
            top: center,
            width: knob,
            height: knob,
            borderRadius: knob / 2,
            borderWidth: 1.5 * scale,
            borderStyle: 'dashed',
            borderColor: colors.dim,
          }}
        />
      )}
      <View
        style={{
          position: 'absolute',
          left: center + deflection * TRAVEL * scale,
          top: center,
          width: knob,
          height: knob,
          borderRadius: knob / 2,
          backgroundColor: colors.disabled,
        }}
      />
    </View>
  );
}
