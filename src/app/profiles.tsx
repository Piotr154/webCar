import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileCard } from '@/components/ProfileCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Label } from '@/components/Typography';
import { useProfiles } from '@/state/ProfileContext';
import { colors, space } from '@/theme';

// Ekran Driver profiles (10, 10A).
export default function ProfilesScreen() {
  const { profiles, activeProfile, activate } = useProfiles();
  const insets = useSafeAreaInsets();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Zaznaczenie liczy się tylko dla istniejącego, nieaktywnego profilu
  // (np. po usunięciu zaznaczonego profilu przycisk sam znika).
  const selected = profiles.find(
    (p) => p.id === selectedId && p.id !== activeProfile?.id,
  );

  function toggleSelect(id: number) {
    setSelectedId((current) =>
      current === id || id === activeProfile?.id ? null : id,
    );
  }

  async function activateSelected() {
    if (!selected) return;
    try {
      await activate(selected.id);
      setSelectedId(null);
    } catch (e) {
      console.error('Nie udało się aktywować profilu', e);
    }
  }

  // B13: okna 11, 11A i 11B.
  function openNew() {}
  function openEdit(_id: number) {}
  function openDelete(_id: number) {}

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Driver profiles" />
      <ScrollView
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          !selected && { paddingBottom: Math.max(insets.bottom, space.xl) },
        ]}
      >
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            active={profile.id === activeProfile?.id}
            selected={profile.id === selected?.id}
            onPress={() => toggleSelect(profile.id)}
            onEdit={() => openEdit(profile.id)}
            onDelete={() => openDelete(profile.id)}
          />
        ))}
        <Pressable
          onPress={openNew}
          accessibilityRole="button"
          accessibilityLabel="New profile"
          style={({ pressed }) => [styles.newTile, pressed && styles.pressed]}
        >
          <Label size={15} color={colors.accent}>
            +
          </Label>
          <Label size={13} style={styles.newLabel}>
            New profile
          </Label>
        </Pressable>
      </ScrollView>
      {selected && (
        <View
          style={[
            styles.bottom,
            { paddingBottom: Math.max(insets.bottom, space.xl) },
          ]}
        >
          <PrimaryButton label="Use this profile" onPress={activateSelected} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { flex: 1 },
  listContent: { paddingHorizontal: space.l, gap: 12 },
  newTile: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.disabled,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  newLabel: { letterSpacing: 1.8 },
  pressed: { opacity: 0.6 },
  bottom: { paddingHorizontal: space.l, paddingTop: space.m },
});
