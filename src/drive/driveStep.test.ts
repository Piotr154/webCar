import { driveStep, toggleCruise, type DriveInput } from '@/drive/driveStep';

const idle: DriveInput = {
  pedal: null,
  estop: false,
  autoStop: false,
  offline: false,
};

test('tempomat trzyma moc bez pedału', () => {
  expect(driveStep({ power: 30, cruise: true }, idle)).toEqual({
    power: 30,
    cruise: true,
  });
});

test('trzymany pedał nie wyłącza tempomatu, moc stoi', () => {
  for (const pedal of ['FWD', 'REV'] as const) {
    expect(driveStep({ power: 30, cruise: true }, { ...idle, pedal })).toEqual({
      power: 30,
      cruise: true,
    });
  }
});

test('bez tempomatu FWD przyspiesza, a REV hamuje od bieżącej mocy', () => {
  const state = { power: 30, cruise: false };
  expect(driveStep(state, { ...idle, pedal: 'FWD' }).power).toBeGreaterThan(30);
  expect(driveStep(state, { ...idle, pedal: 'REV' }).power).toBeLessThan(30);
});

test('E-STOP: moc 0, tempomat wyłączony, pedał nic nie zmienia', () => {
  expect(
    driveStep({ power: 30, cruise: true }, { ...idle, estop: true }),
  ).toEqual({
    power: 0,
    cruise: false,
  });
  expect(
    driveStep(
      { power: 0, cruise: false },
      { ...idle, estop: true, pedal: 'FWD' },
    ).power,
  ).toBe(0);
});

test('brak połączenia: moc 0 i tempomat wyłączony, także przy trzymanym FWD', () => {
  expect(
    driveStep({ power: 30, cruise: true }, { ...idle, offline: true }),
  ).toEqual({
    power: 0,
    cruise: false,
  });
  expect(
    driveStep(
      { power: 50, cruise: false },
      { ...idle, offline: true, pedal: 'FWD' },
    ).power,
  ).toBe(0);
});

test('auto-stop: tempomat wyłączony, moc 0', () => {
  expect(
    driveStep({ power: 30, cruise: true }, { ...idle, autoStop: true }),
  ).toEqual({
    power: 0,
    cruise: false,
  });
});

test('auto-stop z trzymanym FWD wysyła 0, żeby auto zdjęło blokadę', () => {
  expect(
    driveStep(
      { power: 0, cruise: false },
      { ...idle, autoStop: true, pedal: 'FWD' },
    ).power,
  ).toBe(0);
});

test('auto-stop nie blokuje jazdy wstecz', () => {
  expect(
    driveStep(
      { power: 0, cruise: false },
      { ...idle, autoStop: true, pedal: 'REV' },
    ).power,
  ).toBeLessThan(0);
});

test('auto-stop: hamowanie FWD z jazdy wstecz nie przechodzi na moc dodatnią', () => {
  expect(
    driveStep(
      { power: -0.5, cruise: false },
      { ...idle, autoStop: true, pedal: 'FWD' },
    ).power,
  ).toBe(0);
});

test('CRUISE włącza się tylko przy mocy > 0 i bez E-STOP', () => {
  expect(toggleCruise({ power: 30, cruise: false }, false).cruise).toBe(true);
  expect(toggleCruise({ power: 0.4, cruise: false }, false).cruise).toBe(false);
  expect(toggleCruise({ power: -30, cruise: false }, false).cruise).toBe(false);
  expect(toggleCruise({ power: 30, cruise: false }, true).cruise).toBe(false);
});

test('ponowne dotknięcie CRUISE wyłącza tempomat, moc zostaje', () => {
  expect(toggleCruise({ power: 30, cruise: true }, false)).toEqual({
    power: 30,
    cruise: false,
  });
});
