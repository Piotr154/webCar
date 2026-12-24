import {
  MAX_NAME_LENGTH,
  isNameValid,
  normalizeName,
  type Profile,
} from '@/db/profiles';

// Reguły nazwy profilu z sekcji 7 kontekstu (zadanie B17).

// Profil z wartościami domyślnymi; w testach liczą się tylko id i name.
function profile(id: number, name: string): Profile {
  return {
    id,
    name,
    steering: 'STICK',
    camera: true,
    blinkers: true,
    powerLimit: 30,
    autostopCm: 30,
    ledColor: '#639922',
    brightness: 50,
    horn: 1,
    volume: 15,
    radio: 0,
  };
}

const PROFILES = [profile(1, 'DRIVER'), profile(2, 'MAJA')];

test('MAX_NAME_LENGTH to 12', () => {
  expect(MAX_NAME_LENGTH).toBe(12);
});

test.each([
  { raw: 'maja', name: 'MAJA', why: 'zamiana na wielkie litery' },
  { raw: '  Maja  ', name: 'MAJA', why: 'spacje na brzegach obcięte' },
  { raw: 'Tiki Taki', name: 'TIKI TAKI', why: 'spacja w środku zostaje' },
  { raw: '   ', name: '', why: 'same spacje dają pustą nazwę' },
])('normalizeName — $why: "$raw" → "$name"', ({ raw, name }) => {
  expect(normalizeName(raw)).toBe(name);
});

test.each([
  { name: '', valid: false, why: 'pusta nazwa' },
  { name: '   ', valid: false, why: 'same spacje' },
  { name: 'K', valid: true, why: '1 znak' },
  { name: 'ABCDEFGHIJKL', valid: true, why: '12 znaków' },
  { name: 'ABCDEFGHIJKLM', valid: false, why: '13 znaków' },
  {
    name: ' ABCDEFGHIJKL ',
    valid: true,
    why: '12 znaków ze spacjami na brzegach',
  },
  { name: 'karol', valid: true, why: 'nowa nazwa małymi literami' },
  { name: 'MAJA', valid: false, why: 'duplikat' },
  { name: 'maja', valid: false, why: 'duplikat innej wielkości liter' },
  { name: ' Maja ', valid: false, why: 'duplikat ze spacjami na brzegach' },
])('isNameValid przy tworzeniu — $why: "$name"', ({ name, valid }) => {
  expect(isNameValid(name, PROFILES)).toBe(valid);
});

// Edycja profilu MAJA (id 2): własną nazwę można zostawić, cudzej nie.
test.each([
  { name: 'MAJA', valid: true, why: 'własna nazwa' },
  { name: 'maja', valid: true, why: 'własna nazwa innej wielkości liter' },
  { name: 'MAJKA', valid: true, why: 'nowa nazwa' },
  { name: 'driver', valid: false, why: 'nazwa innego profilu' },
  { name: '', valid: false, why: 'pusta nazwa' },
])('isNameValid przy edycji — $why: "$name"', ({ name, valid }) => {
  expect(isNameValid(name, PROFILES, 2)).toBe(valid);
});
