import { stickToSteer } from '@/drive/steering';

test.each([
  { dx: 0, s: 0, why: 'środek' },
  { dx: 14, s: 0, why: 'strefa martwa' },
  { dx: -14, s: 0, why: 'strefa martwa w lewo' },
  { dx: 15, s: 0, why: 'brak skoku na skraju strefy martwej' },
  { dx: 57.5, s: 50, why: 'połowa zakresu' },
  { dx: -57.5, s: -50, why: 'połowa zakresu w lewo' },
  { dx: 100, s: 100, why: 'krawędź w prawo' },
  { dx: -100, s: -100, why: 'krawędź w lewo' },
  { dx: 150, s: 100, why: 'obcięcie poza drążkiem' },
])('$why: dx $dx → s $s', ({ dx, s }) => {
  expect(stickToSteer(dx, 100)).toBe(s);
});
