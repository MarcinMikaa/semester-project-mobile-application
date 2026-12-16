import { describe, expect, it } from '@jest/globals';
import type { ActivityStatus, Pet } from '../types';
import {
  addWeeks,
  countActivitiesPerPetInWeek,
  formatWeekRange,
  groupActivitiesByPetInWeek,
  startOfWeek,
} from '../weeklySummary';

const PETS: Pet[] = [
  { id: 'burek', name: 'Burek', species: 'pies' },
  { id: 'mruczek', name: 'Mruczek', species: 'kot' },
  { id: 'nemo', name: 'Nemo', species: 'rybka' },
];

const at = (petId: string, date: Date, status: ActivityStatus = 'done') => ({
  petId,
  date: date.toISOString(),
  status,
});

const WEEK_START = new Date(2026, 10, 30);

describe('startOfWeek', () => {
  it('dla niedzieli 23:59 i poniedziałku 00:00 zwraca poniedziałek tego samego tygodnia', () => {
    expect(startOfWeek(new Date(2026, 11, 6, 23, 59))).toEqual(WEEK_START);
    expect(startOfWeek(new Date(2026, 10, 30, 0, 0))).toEqual(WEEK_START);
    expect(formatWeekRange(WEEK_START)).toBe('30.11.2026 – 06.12.2026');
  });

  it('przy zmianie czasu (25.10.2026) następny tydzień zaczyna się o północy', () => {
    const weekWithTimeChange = startOfWeek(new Date(2026, 9, 25, 12, 0));
    const nextWeek = addWeeks(weekWithTimeChange, 1);

    expect(weekWithTimeChange).toEqual(new Date(2026, 9, 19));
    expect(nextWeek).toEqual(new Date(2026, 9, 26));
    expect(addWeeks(nextWeek, -1)).toEqual(weekWithTimeChange);
  });
});

describe('countActivitiesPerPetInWeek (MOB-029-BR-02)', () => {
  it('liczy czynności każdego zwierzęcia w tygodniu, także zero', () => {
    const activities = [
      at('burek', new Date(2026, 10, 30, 8, 0)),
      at('burek', new Date(2026, 11, 3, 18, 0)),
      at('mruczek', new Date(2026, 11, 6, 23, 59)),
    ];

    expect(countActivitiesPerPetInWeek(PETS, activities, WEEK_START)).toEqual([
      { petId: 'burek', petName: 'Burek', count: 2 },
      { petId: 'mruczek', petName: 'Mruczek', count: 1 },
      { petId: 'nemo', petName: 'Nemo', count: 0 },
    ]);
  });

  it('nie liczy czynności spoza tygodnia: niedziela 23:59 wcześniej i poniedziałek 00:00 później', () => {
    const activities = [at('burek', new Date(2026, 10, 29, 23, 59)), at('burek', new Date(2026, 11, 7, 0, 0))];

    expect(countActivitiesPerPetInWeek(PETS, activities, WEEK_START)[0].count).toBe(0);
  });

  it('pomija czynność z niepoprawną datą', () => {
    const activities = [{ petId: 'burek', date: 'nie-data', status: 'done' as const }];

    expect(countActivitiesPerPetInWeek(PETS, activities, WEEK_START)[0].count).toBe(0);
  });

  it('nie liczy zaplanowanych czynności', () => {
    const activities = [at('burek', new Date(2026, 11, 1, 9, 0)), at('burek', new Date(2026, 11, 2, 9, 0), 'planned')];

    expect(countActivitiesPerPetInWeek(PETS, activities, WEEK_START)[0].count).toBe(1);
  });
});

describe('groupActivitiesByPetInWeek', () => {
  it('przypisuje wykonane czynności tygodnia do zwierząt, od poniedziałku, bez zaplanowanych i spoza tygodnia', () => {
    const activities = [
      { id: 'b2', ...at('burek', new Date(2026, 11, 3, 18, 0)) },
      { id: 'b1', ...at('burek', new Date(2026, 10, 30, 8, 0)) },
      { id: 'plan', ...at('burek', new Date(2026, 11, 2, 9, 0), 'planned') },
      { id: 'wcześniej', ...at('burek', new Date(2026, 10, 29, 23, 59)) },
      { id: 'm1', ...at('mruczek', new Date(2026, 11, 6, 23, 59)) },
    ];

    const groups = groupActivitiesByPetInWeek(PETS, activities, WEEK_START);

    expect(groups.map((group) => [group.petName, group.activities.map((activity) => activity.id)])).toEqual([
      ['Burek', ['b1', 'b2']],
      ['Mruczek', ['m1']],
      ['Nemo', []],
    ]);
  });
});
