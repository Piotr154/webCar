import { Button } from '@/components/Button';
import { ColorPicker } from '@/components/ColorPicker';
import { Dialog } from '@/components/Dialog';
import { FormDialog, NameField } from '@/components/FormDialog';
import { EqualizerIcon } from '@/components/EqualizerIcon';
import { InfoTile } from '@/components/InfoTile';
import { ListRow } from '@/components/ListRow';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SegmentedSlider } from '@/components/SegmentedSlider';
import { SignalBars } from '@/components/SignalBars';
import { Toggle } from '@/components/Toggle';
import { Heading, Label, Mono } from '@/components/Typography';
import { resetDb } from '@/db/db';
import { isNameValid, normalizeName } from '@/db/profiles';
import type { ProfileChanges } from '@/db/profiles';
import { useProfiles } from '@/state/ProfileContext';
import { colors, space, underglowColors } from '@/theme';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const MOCKUP_PROFILES: { name: string; changes: ProfileChanges }[] = [
  {
    name: 'KAROL',
    changes: {
      ledColor: underglowColors[0],
      powerLimit: 45,
      steering: 'STICK',
      camera: true,
      blinkers: true,
      autostopCm: 20,
      brightness: 60,
      horn: 3,
      volume: 22,
      radio: 1,
    },
  },
  { name: 'MAJA', changes: { ledColor: underglowColors[4] } },
  {
    name: 'DEMO / EXPO',
    changes: { ledColor: underglowColors[1], powerLimit: 25 },
  },
  {
    name: 'BENCH',
    changes: { ledColor: underglowColors[6], powerLimit: 100 },
  },
];

// Nazwy z makiet 14 i 18 — w B15 i B16 trafią do wspólnego miejsca.
const HORN_SOUNDS = ['Beep', 'Tram bell', 'Airhorn', 'Duck', 'Truck', 'Siren'];
const STATIONS = [
  'Skibidi67',
  'Tikitiki phonk',
  'JagodaFM',
  'Wojtek&Wojtek',
  'Pizzazkebabem',
];

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

export default function DevScreen() {
  const { profiles, activeProfile, activate, create, update, reload } =
    useProfiles();
  const [dialog, setDialog] = useState<'delete' | 'noConnection' | null>(null);
  const [steering, setSteering] = useState<'STICK' | 'GYRO'>('STICK');
  const [blinkers, setBlinkers] = useState(true);
  const [horn, setHorn] = useState(3);
  const [radio, setRadio] = useState(1);
  const [ledColor, setLedColor] = useState(underglowColors[0]);
  const [powerLimit, setPowerLimit] = useState(45);
  const [autostop, setAutostop] = useState(20);
  const [brightness, setBrightness] = useState(60);
  const [volume, setVolume] = useState(22);
  // 11: nowy profil (puste pole), 11A: edycja aktywnego profilu.
  const [form, setForm] = useState<'new' | 'edit' | null>(null);
  const [name, setName] = useState('');
  const editedId = form === 'edit' ? activeProfile?.id : undefined;
  const nameValid = isNameValid(name, profiles, editedId);

  function openForm(kind: 'new' | 'edit') {
    setName(kind === 'edit' ? (activeProfile?.name ?? '') : '');
    setForm(kind);
  }

  function activateNext() {
    if (profiles.length < 2) return;
    // getProfiles() stawia aktywny profil na początku, więc do przełączania
    // bierzemy stałą kolejność: od najstarszego (najmniejsze id).
    const ordered = [...profiles].sort((a, b) => a.id - b.id);
    const i = ordered.findIndex((p) => p.id === activeProfile?.id);
    const next = ordered[(i + 1) % ordered.length];
    activate(next.id).catch((e) =>
      console.error('Nie udało się aktywować profilu', e),
    );
  }

  async function addMockupProfiles() {
    let karolId: number | null = null;
    for (const mock of MOCKUP_PROFILES) {
      const existing = profiles.find(
        (p) => normalizeName(p.name) === mock.name,
      );
      const id = existing ? existing.id : await create(mock.name);
      await update(id, mock.changes);
      if (mock.name === 'KAROL') karolId = id;
    }
    if (karolId !== null) await activate(karolId);
  }
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Label>ScreenHeader (B6)</Label>
        <ScreenHeader title="Drive settings" />
        <ScreenHeader title="Driver profiles" />
        <Label style={styles.gap}>InfoTile (B6)</Label>
        <View style={styles.tileRow}>
          <InfoTile label="Driver" style={styles.tile}>
            KAROL
          </InfoTile>
          <InfoTile label="Connection" style={styles.tile}>
            <View style={styles.connection}>
              <SignalBars level={4} />
              <Heading size={26}>ONLINE</Heading>
            </View>
          </InfoTile>
        </View>
        <View style={styles.tileRow}>
          <InfoTile label="Steering" style={styles.tile}>
            STICK
          </InfoTile>
          <InfoTile
            label="Power limit"
            valueColor={colors.accent}
            style={styles.tile}
          >
            45%
          </InfoTile>
        </View>
        <Label style={styles.gap}>SignalBars (B6)</Label>
        <View style={styles.barsRow}>
          {[0, 1, 2, 3, 4].map((level) => (
            <SignalBars key={level} level={level} size="large" />
          ))}
          <SignalBars level={1} size="large" color={colors.danger} />
        </View>
        <View style={styles.barsRow}>
          {[0, 1, 2, 3, 4].map((level) => (
            <SignalBars key={level} level={level} />
          ))}
        </View>
        <Label style={styles.gap}>Button (B6)</Label>
        <View style={styles.buttonRow}>
          <Button label="Cancel" onPress={() => console.log('cancel')} />
          <Button
            label="Delete"
            variant="danger"
            onPress={() => console.log('delete')}
          />
        </View>
        <View style={styles.buttonRow}>
          <Button label="Quit" onPress={() => console.log('quit')} />
          <Button
            label="Retry"
            variant="danger"
            onPress={() => console.log('retry')}
          />
        </View>
        <View style={styles.buttonRow}>
          <Button
            label="Close"
            cutCorner
            onPress={() => console.log('close')}
          />
        </View>
        <Label style={styles.gap}>PrimaryButton (B6)</Label>
        <View style={styles.stack}>
          <PrimaryButton
            label="Drive"
            size="large"
            onPress={() => console.log('drive')}
          />
          <PrimaryButton
            label="Drive"
            size="large"
            disabled
            onPress={() =>
              console.log('drive (wyłączony — nie powinno się pojawić)')
            }
          />
          <PrimaryButton
            label="Use this profile"
            onPress={() => console.log('use this profile')}
          />
          <PrimaryButton
            label="Test horn"
            icon="horn"
            onPress={() => console.log('test horn')}
          />
        </View>
        <Label style={styles.gap}>Dialog (B6)</Label>
        <View style={styles.buttonRow}>
          <Button label="11B" onPress={() => setDialog('delete')} />
          <Button label="19" onPress={() => setDialog('noConnection')} />
        </View>
        <Dialog visible={dialog === 'delete'} title="Delete Maja's profile?">
          <Button label="Cancel" onPress={() => setDialog(null)} />
          <Button
            label="Delete"
            variant="danger"
            onPress={() => setDialog(null)}
          />
        </Dialog>
        <Dialog
          visible={dialog === 'noConnection'}
          title="No connection"
          marker
        >
          <Button label="Close" cutCorner onPress={() => setDialog(null)} />
        </Dialog>
        <Label style={styles.gap}>SegmentedSlider (B11, 13)</Label>
        <View style={styles.stack}>
          <SegmentedSlider
            label="Power limit"
            size="large"
            unit="%"
            value={powerLimit}
            min={0}
            max={100}
            step={5}
            onChangeEnd={(v) => {
              console.log('onChangeEnd powerLimit', v);
              setPowerLimit(v);
            }}
          />
          <SegmentedSlider
            label="Auto-stop"
            size="large"
            unit="cm"
            maxLabel="100 cm"
            color={colors.info}
            value={autostop}
            min={0}
            max={100}
            step={5}
            onChangeEnd={(v) => {
              console.log('onChangeEnd autostop', v);
              setAutostop(v);
            }}
          />
        </View>
        <Label style={styles.gap}>SegmentedSlider (B11, 14, 18)</Label>
        <View style={styles.stack}>
          <SegmentedSlider
            label="Brightness"
            unit="%"
            segments={15}
            color={ledColor}
            value={brightness}
            min={0}
            max={100}
            step={5}
            onChangeEnd={(v) => {
              console.log('onChangeEnd brightness', v);
              setBrightness(v);
            }}
          />
          <SegmentedSlider
            label="Volume"
            segments={15}
            color={colors.muted3}
            value={volume}
            min={0}
            max={30}
            step={1}
            onChangeEnd={(v) => {
              console.log('onChangeEnd volume', v);
              setVolume(v);
            }}
          />
        </View>
        <Label style={styles.gap}>FormDialog (B11, 11, 11A)</Label>
        <View style={styles.buttonRow}>
          <Button label="11" onPress={() => openForm('new')} />
          <Button label="11A" onPress={() => openForm('edit')} />
        </View>
        <FormDialog
          visible={form !== null}
          title={form === 'edit' ? 'Edit profile' : 'New profile'}
          onClose={() => setForm(null)}
        >
          <NameField value={name} onChangeText={setName} />
          <PrimaryButton
            label={form === 'edit' ? 'Save' : 'Create'}
            disabled={!nameValid}
            onPress={() => {
              console.log(form, JSON.stringify(name.trim()));
              setForm(null);
            }}
          />
        </FormDialog>
        <Label style={styles.gap}>ColorPicker (B11, 14)</Label>
        <View style={styles.panel}>
          <Label size={13}>Underglow</Label>
          <View style={styles.panelBody}>
            <ColorPicker
              colors={underglowColors}
              value={ledColor}
              onChange={setLedColor}
            />
          </View>
        </View>
        <Label style={styles.gap}>ListRow — sound (B11, 14)</Label>
        <View style={styles.list}>
          {HORN_SOUNDS.map((name, i) => (
            <ListRow
              key={name}
              variant="sound"
              number={pad2(i + 1)}
              label={name}
              selected={horn === i + 1}
              onPress={() => setHorn(i + 1)}
            />
          ))}
        </View>
        <Label style={styles.gap}>ListRow — station (B11, 18)</Label>
        <View style={styles.list}>
          <ListRow
            label="Off"
            selected={radio === 0}
            onPress={() => setRadio(0)}
          />
          {STATIONS.map((name, i) => (
            <ListRow
              key={name}
              number={pad2(i + 1)}
              label={name}
              selected={radio === i + 1}
              onPress={() => setRadio(i + 1)}
              right={radio === i + 1 ? <EqualizerIcon /> : undefined}
            />
          ))}
        </View>
        <Label style={styles.gap}>Toggle (B11)</Label>
        <View style={styles.stack}>
          <Toggle
            size="large"
            options={[
              { label: 'Stick', value: 'STICK' },
              { label: 'Gyro', value: 'GYRO' },
            ]}
            value={steering}
            onChange={setSteering}
          />
          <View style={styles.toggleRow}>
            <Label size={18} color={colors.muted2}>
              Blinkers
            </Label>
            <Toggle
              options={[
                { label: 'Off', value: false },
                { label: 'On', value: true },
              ]}
              value={blinkers}
              onChange={setBlinkers}
            />
          </View>
        </View>
        <Label style={styles.gap}>Heading 88</Label>
        <Heading size={88}>WebCar</Heading>
        <Label style={styles.gap}>Heading 34</Label>
        <Heading>Driver profiles</Heading>
        <Label style={styles.gap}>Heading 26 accent</Label>
        <Heading size={26} color={colors.accent}>
          45 %
        </Heading>
        <Label style={styles.gap}>Label</Label>
        <Label>Hello Karol</Label>
        <Label style={styles.gap}>Mono</Label>
        <Mono>24 MS · 04:12</Mono>
        <Label style={styles.gap}>Baza</Label>
        <View style={styles.buttonRow}>
          <Button
            label="Reset bazy"
            variant="danger"
            onPress={() =>
              resetDb()
                .then(reload)
                .catch((e) => console.error('Reset bazy nie udał się', e))
            }
          />
        </View>
        <Label style={styles.gap}>Profile</Label>
        <View style={styles.buttonRow}>
          <Button
            label="+ Dodaj profil"
            onPress={() =>
              create(`TEST${profiles.length}`).catch((e) =>
                console.error('Nie udało się dodać profilu', e),
              )
            }
          />
        </View>
        <View style={styles.buttonRow}>
          <Button label="Aktywuj następny" onPress={activateNext} />
        </View>
        <View style={styles.buttonRow}>
          <Button
            label="Profile z makiet"
            onPress={() =>
              addMockupProfiles().catch((e) =>
                console.error('Nie udało się dodać profili z makiet', e),
              )
            }
          />
        </View>
        {profiles.map((p) => (
          <Pressable
            key={p.id}
            onPress={() => activate(p.id)}
            style={styles.profileItem}
          >
            <Mono>
              {p.id === activeProfile?.id ? '● ' : '○ '}
              {p.name}
            </Mono>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: space.l },
  gap: { marginTop: space.l },
  tileRow: { flexDirection: 'row', gap: space.s, marginTop: space.s },
  tile: { flex: 1 },
  stack: { gap: space.m, marginTop: space.s },
  buttonRow: { flexDirection: 'row', gap: 10, marginTop: space.s },
  panel: {
    backgroundColor: colors.surface,
    padding: 18,
    marginTop: space.s,
  },
  panelBody: { marginTop: space.m },
  list: { gap: 8, marginTop: space.s },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileItem: { paddingVertical: space.s },
  connection: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.l,
    marginTop: space.s,
  },
});
