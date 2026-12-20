import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { CutCornerView } from '@/components/CutCornerView';
import { Heading, Label, headingTextStyle } from '@/components/Typography';
import { MAX_NAME_LENGTH } from '@/db/profiles';
import { colors, overlay } from '@/theme';

const CUT = 18;

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void; // ✕ i systemowy przycisk wstecz (Android)
  children: ReactNode; // pola i przycisk (np. NameField + PrimaryButton)
};

// Okno formularza z makiet 11 i 11A. Stoi w górnej części ekranu,
// żeby klawiatura go nie zasłaniała. Dotknięcie tła nie zamyka okna.
export function FormDialog({ visible, title, onClose, children }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <CutCornerView
          cut={CUT}
          fill={colors.background}
          stroke={colors.segmentOff}
          strokeWidth={1.5}
          style={styles.panel}
        >
          <View style={styles.titleRow}>
            <View style={styles.bar} />
            <Heading size={32} style={styles.title}>
              {title}
            </Heading>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <View
                style={[styles.closeBar, { transform: [{ rotate: '45deg' }] }]}
              />
              <View
                style={[styles.closeBar, { transform: [{ rotate: '-45deg' }] }]}
              />
            </Pressable>
          </View>
          {children}
        </CutCornerView>
      </View>
    </Modal>
  );
}

type NameFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean;
};

// Pole NAME z 11 i 11A. maxLength pilnuje 12 znaków już przy wpisywaniu;
// obcinanie spacji i duplikaty sprawdza isNameValid przy przycisku.
export function NameField({
  value,
  onChangeText,
  autoFocus = true,
}: NameFieldProps) {
  return (
    <View style={styles.field}>
      <Label size={13}>Name</Label>
      {/* Tło i kreska na View: pochylenie z headingTextStyle przekrzywiłoby je. */}
      <View style={styles.inputBox}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          autoFocus={autoFocus}
          maxLength={MAX_NAME_LENGTH}
          placeholder="Enter name"
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          autoCapitalize="characters"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="done"
          style={[headingTextStyle, styles.input]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: overlay,
    paddingHorizontal: 18,
    paddingTop: 140, // jak w makiecie: miejsce na klawiaturę pod oknem
  },
  panel: { padding: 22, gap: 18 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bar: {
    width: 6,
    height: 40,
    backgroundColor: colors.accent,
    transform: [{ skewX: '-12deg' }],
  },
  title: { flex: 1 },
  close: {
    width: 48,
    height: 48,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBar: {
    position: 'absolute',
    left: 9.5,
    top: 21,
    width: 26,
    height: 3,
    backgroundColor: colors.text2,
  },
  pressed: { opacity: 0.6 },
  field: { gap: 12 },
  inputBox: {
    backgroundColor: colors.surface,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
    padding: 16,
  },
  input: { fontSize: 30, color: colors.text, padding: 0 },
});
