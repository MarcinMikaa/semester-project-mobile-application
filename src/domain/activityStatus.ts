import type { CareActivity } from './types';

type Sortable = Pick<CareActivity, 'id' | 'date' | 'status'>;

export type PlannedGroups<T> = {
  overdue: T[];
  upcoming: T[];
};

function byDateAscending(a: Sortable, b: Sortable): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  return a.id < b.id ? -1 : 1;
}

export function isOverdue(activity: Pick<CareActivity, 'date' | 'status'>, now: Date): boolean {
  return activity.status === 'planned' && new Date(activity.date).getTime() < now.getTime();
}

export function selectDone<T extends Pick<CareActivity, 'status'>>(activities: readonly T[]): T[] {
  return activities.filter((activity) => activity.status === 'done');
}

export function groupPlanned<T extends Sortable>(activities: readonly T[], now: Date): PlannedGroups<T> {
  const planned = activities.filter((activity) => activity.status === 'planned').sort(byDateAscending);

  return {
    overdue: planned.filter((activity) => isOverdue(activity, now)),
    upcoming: planned.filter((activity) => !isOverdue(activity, now)),
  };
}

export function markActivityDone(activity: CareActivity, now: Date): CareActivity {
  const isInFuture = new Date(activity.date).getTime() > now.getTime();

  return {
    id: activity.id,
    petId: activity.petId,
    kind: activity.kind,
    description: activity.description,
    status: 'done',
    date: isInFuture ? now.toISOString() : activity.date,
  };
}