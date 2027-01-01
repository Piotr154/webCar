import { useState } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import {
  GestureDetector,
  useManualGesture,
} from 'react-native-gesture-handler';

import { MENU_ITEMS } from '@/app/menu';
import { CutCornerView } from '@/components/CutCornerView';
import { Chevron } from '@/components/PrimaryButton';
import { Heading } from '@/components/Typography';
import { navigateFromMenu } from '@/navigation';
import { colors, overlay } from '@/theme';

type Props = { onClose: () => void; leftInset: number; scale: number };

export function DriveMenu({ onClose, leftInset, scale }: Props) {
  const backdrop = useManualGesture({
    runOnJS: true,
    onTouchesUp: (e) => {
      if (e.numberOfTouches === 0) onClose();
    },
  });

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.panel,
          {
            width: leftInset + 430 * scale,
            paddingLeft: leftInset + 20 * scale,
            paddingRight: 20 * scale,
            paddingVertical: 18 * scale,
            gap: 14 * scale,
            borderRightWidth: 1.5 * scale,
          },
        ]}
      >
        <View style={[styles.header, { gap: 14 * scale }]}>
          <View
            style={[styles.bar, { width: 6 * scale, height: 46 * scale }]}
          />
          <Heading
            size={38 * scale}
            style={[styles.brand, { marginVertical: -6 * scale }]}
          >
            WebCar
          </Heading>
          <TouchButton
            onPress={onClose}
            hitSlop={8}
            accessibilityLabel="Zamknij menu"
            style={[
              styles.close,
              {
                width: 48 * scale,
                height: 48 * scale,
                borderWidth: 1.5 * scale,
              },
            ]}
          >
            {['45deg', '-45deg'].map((rotate) => (
              <View
                key={rotate}
                style={[
                  styles.closeBar,
                  {
                    left: 9.5 * scale,
                    top: 21 * scale,
                    width: 26 * scale,
                    height: 3 * scale,
                    transform: [{ rotate }],
                  },
                ]}
              />
            ))}
          </TouchButton>
        </View>

        <View style={[styles.items, { gap: 8 * scale }]}>
          {MENU_ITEMS.map((item) => (
            <TouchButton
              key={item.label}
              onPress={() => navigateFromMenu(item.href)}
              style={[
                styles.item,
                {
                  height: 68 * scale,
                  paddingHorizontal: 14 * scale,
                  borderLeftWidth: 4 * scale,
                },
              ]}
            >
              <Heading size={21 * scale} color={colors.text2}>
                {item.label}
              </Heading>
            </TouchButton>
          ))}
        </View>

        <TouchButton onPress={onClose} style={styles.back}>
          <CutCornerView
            cut={14 * scale}
            fill={colors.accent}
            style={[
              styles.backBox,
              { height: 58 * scale, paddingHorizontal: 18 * scale },
            ]}
          >
            <Heading size={26 * scale} color={colors.onAccent}>
              Back to driving
            </Heading>
            <View style={[styles.arrows, { gap: scale }]}>
              <Chevron
                width={11 * scale}
                height={18 * scale}
                color={colors.onAccent}
              />
              <Chevron
                width={11 * scale}
                height={18 * scale}
                color={colors.onAccent}
              />
            </View>
          </CutCornerView>
        </TouchButton>
      </View>

      <GestureDetector gesture={backdrop}>
        <View
          accessible
          accessibilityLabel="Zamknij menu"
          style={styles.backdrop}
        />
      </GestureDetector>
    </View>
  );
}

type TouchButtonProps = ViewProps & { onPress: () => void };

function TouchButton({ onPress, style, ...rest }: TouchButtonProps) {
  const [pressed, setPressed] = useState(false);
  const touch = useManualGesture({
    runOnJS: true,
    onTouchesDown: () => setPressed(true),
    onTouchesUp: (e) => {
      if (e.numberOfTouches > 0) return;
      setPressed(false);
      onPress();
    },
    onTouchesCancel: () => setPressed(false),
  });

  return (
    <GestureDetector gesture={touch}>
      <View
        accessible
        accessibilityRole="button"
        {...rest}
        style={[style, pressed && styles.pressed]}
      />
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
  },
  backdrop: { flex: 1, backgroundColor: overlay },
  panel: {
    backgroundColor: colors.background,
    borderRightColor: colors.segmentOff,
  },
  header: { flexDirection: 'row', alignItems: 'center' },
  bar: { backgroundColor: colors.accent, transform: [{ skewX: '-12deg' }] },
  brand: { flex: 1 },
  close: { borderColor: colors.border },
  closeBar: { position: 'absolute', backgroundColor: colors.text2 },
  items: { flexDirection: 'row', flexWrap: 'wrap' },
  item: {
    flexGrow: 1,
    flexBasis: '45%',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderLeftColor: colors.borderSoft,
  },
  back: { marginTop: 'auto' },
  backBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrows: { flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.6 },
});
