import { describe, expect, it } from '@jest/globals';
import { groupPlanned, isOverdue, markActivityDone, selectDone } from '../activityStatus';
import type { ActivityStatus, CareActivity } from '../types';

const NOW = new Date(2026, 11, 16, 12, 0);

function activity(id: string, date: Date, status: ActivityStatus): CareActivity {
  return { id, petId: 'burek', kind: 'walk', date: date.toISOString(), description: 'Spacer', status };
}

const ids = (list: CareActivity[]) => list.map((item) => item.id);

describe('isOverdue', () => {
  it('termin minutę przed "teraz" jest zaległy, a równy "teraz" jeszcze nie (granica)', () => {
    expect(isOverdue(activity('a', new Date(2026, 11, 16, 11, 59), 'planned'), NOW)).toBe(true);
    expect(isOverdue(activity('b', NOW, 'planned'), NOW)).toBe(false);
  });

  it('wykonana czynność nigdy nie jest zaległa', () => {
    expect(isOverdue(activity('a', new Date(2026, 11, 1, 9, 0), 'done'), NOW)).toBe(false);
  });
});

describe('groupPlanned i selectDone', () => {
  const list = [
    activity('jutro', new Date(2026, 11, 17, 9, 0), 'planned'),
    activity('wczoraj', new Date(2026, 11, 15, 9, 0), 'planned'),
    activity('teraz', NOW, 'planned'),
    activity('przedwczoraj', new Date(2026, 11, 14, 9, 0), 'planned'),
    activity('wykonana', new Date(2026, 11, 15, 10, 0), 'done'),
  ];

  it('dzieli zaplanowane na zaległe i nadchodzące, od najbliższego terminu', () => {
    const groups = groupPlanned(list, NOW);

    expect(ids(groups.overdue)).toEqual(['przedwczoraj', 'wczoraj']);
    expect(ids(groups.upcoming)).toEqual(['teraz', 'jutro']);
  });

  it('do historii wybiera tylko wykonane', () => {
    expect(ids(selectDone(list))).toEqual(['wykonana']);
  });
});

describe('markActivityDone', () => {
  it('termin z przyszłości zamienia na "teraz", bo nie można wykonać czegoś w przyszłości', () => {
    expect(markActivityDone(activity('a', new Date(2026, 11, 20, 9, 0), 'planned'), NOW)).toEqual(
      activity('a', NOW, 'done'),
    );
  });

  it('termin, który minął, zostawia bez zmian', () => {
    const date = new Date(2026, 11, 15, 9, 0);

    expect(markActivityDone(activity('a', date, 'planned'), NOW)).toEqual(activity('a', date, 'done'));
  });
});
