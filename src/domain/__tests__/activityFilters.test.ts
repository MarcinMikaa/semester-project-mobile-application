import { describe, expect, it } from '@jest/globals';
import { applyActivityFilters, countActiveFilters, DEFAULT_ACTIVITY_FILTERS } from '../activityFilters';
import type { ActivityKind, CareActivityWithPet } from '../types';

function activity(id: string, petId: string, kind: ActivityKind, date: Date, description: string): CareActivityWithPet {
  return { id, petId, kind, date: date.toISOString(), description, status: 'done', petName: petId };
}

const ACTIVITIES = [
  activity('1', 'burek', 'walk', new Date(2026, 10, 30, 8, 0), 'Spacer w PARKU'),
  activity('2', 'mruczek', 'feeding', new Date(2026, 11, 6, 23, 59), 'Karma mokra'),
  activity('3', 'burek', 'feeding', new Date(2026, 11, 7, 0, 0), 'karma sucha'),
  activity('4', 'burek', 'walk', new Date(2026, 10, 29, 23, 59), 'Łąka za domem'),
];

const ids = (list: CareActivityWithPet[]) => list.map((item) => item.id);

describe('applyActivityFilters', () => {
  it('domyślnie sortuje od najnowszej (MOB-029-FR-07)', () => {
    expect(ids(applyActivityFilters(ACTIVITIES, DEFAULT_ACTIVITY_FILTERS))).toEqual(['3', '2', '1', '4']);
  });

  it('sortuje od najstarszej', () => {
    expect(ids(applyActivityFilters(ACTIVITIES, { ...DEFAULT_ACTIVITY_FILTERS, sort: 'oldest' }))).toEqual([
      '4',
      '1',
      '2',
      '3',
    ]);
  });

  it('szuka w opisie bez względu na wielkość liter, spacje i polskie znaki (MOB-029-FR-05)', () => {
    expect(ids(applyActivityFilters(ACTIVITIES, { ...DEFAULT_ACTIVITY_FILTERS, query: '  KARMA ' }))).toEqual(['3', '2']);
    expect(ids(applyActivityFilters(ACTIVITIES, { ...DEFAULT_ACTIVITY_FILTERS, query: 'łą' }))).toEqual(['4']);
  });

  it('filtruje po zwierzęciu i rodzaju jednocześnie (MOB-029-FR-06)', () => {
    const filters = { ...DEFAULT_ACTIVITY_FILTERS, petId: 'burek', kind: 'walk' as const };

    expect(ids(applyActivityFilters(ACTIVITIES, filters))).toEqual(['1', '4']);
    expect(countActiveFilters(filters)).toBe(2);
  });

  it('zwraca pustą listę, gdy nic nie pasuje, i nie zmienia listy wejściowej', () => {
    const before = ids(ACTIVITIES);

    expect(applyActivityFilters(ACTIVITIES, { ...DEFAULT_ACTIVITY_FILTERS, query: 'weterynarz' })).toEqual([]);
    expect(ids(ACTIVITIES)).toEqual(before);
  });
});
