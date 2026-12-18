import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import { FormDialog, NameField } from '@/components/FormDialog';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileCard } from '@/components/ProfileCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Label } from '@/components/Typography';
import { isNameValid, type Profile } from '@/db/profiles';
import { useProfiles } from '@/state/ProfileContext';
import { colors, space } from '@/theme';

// Ekran Driver profiles (10, 10A) z oknami 11, 11A i 11B.
export default function ProfilesScreen() {
  const { profiles, activeProfile, activate, create, rename, remove } =
    useProfiles();
  const insets = useSafeAreaInsets();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [dialog, setDialog] = useState<'form' | 'delete' | null>(null);
  // Edytowany albo usuwany profil; null = nowy profil. Zostaje po zamknięciu okna,
  // żeby tytuł nie zmienił się w trakcie animacji znikania.
  const [target, setTarget] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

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

  function openForm(profile: Profile | null) {
    setTarget(profile);
    setName(profile?.name ?? '');
    setDialog('form');
  }

  function openDelete(profile: Profile) {
    setTarget(profile);
    setDialog('delete');
  }

  async function saveForm() {
    setSaving(true);
    try {
      if (target) {
        await rename(target.id, name);
      } else {
        await create(name);
      }
      setDialog(null);
    } catch (e) {
      console.error('Nie udało się zapisać profilu', e);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!target || saving) return;
    setSaving(true);
    try {
      await remove(target.id);
      setDialog(null);
    } catch (e) {
      console.error('Nie udało się usunąć profilu', e);
    } finally {
      setSaving(false);
    }
  }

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
            onEdit={() => openForm(profile)}
            onDelete={() => openDelete(profile)}
          />
        ))}
        <Pressable
          onPress={() => openForm(null)}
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

      <FormDialog
        visible={dialog === 'form'}
        title={target ? 'Edit profile' : 'New profile'}
        onClose={() => setDialog(null)}
      >
        <NameField value={name} onChangeText={setName} />
        <PrimaryButton
          label={target ? 'Save' : 'Create'}
          disabled={saving || !isNameValid(name, profiles, target?.id)}
          onPress={saveForm}
        />
      </FormDialog>

      <Dialog
        visible={dialog === 'delete'}
        title={`Delete ${target?.name}'s profile?`}
      >
        <Button label="Cancel" onPress={() => setDialog(null)} />
        <Button label="Delete" variant="danger" onPress={confirmDelete} />
      </Dialog>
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
