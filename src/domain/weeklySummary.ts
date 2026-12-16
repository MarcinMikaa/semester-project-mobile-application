import { formatDate } from './dates';
import type { CareActivity, Pet } from './types';

const DAYS_IN_WEEK = 7;

export type PetWeekCount = {
  petId: string;
  petName: string;
  count: number;
};

export function startOfWeek(date: Date): Date {
  const daysSinceMonday = (date.getDay() + 6) % DAYS_IN_WEEK;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - daysSinceMonday);
}

export function addWeeks(weekStart: Date, weeks: number): Date {
  return new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + weeks * DAYS_IN_WEEK);
}

export type PetWeekActivities<T> = {
  petId: string;
  petName: string;
  activities: T[];
};

type WeekActivity = Pick<CareActivity, 'petId' | 'date' | 'status'>;

function byDateAscending(a: WeekActivity, b: WeekActivity): number {
  if (a.date === b.date) return 0;
  return a.date < b.date ? -1 : 1;
}

export function groupActivitiesByPetInWeek<T extends WeekActivity>(
  pets: readonly Pet[],
  activities: readonly T[],
  weekStart: Date,
): PetWeekActivities<T>[] {
  const weekEnd = addWeeks(weekStart, 1);
  const byPet = new Map<string, T[]>();

  for (const activity of activities) {
    if (activity.status !== 'done') continue;
    const date = new Date(activity.date);
    if (date >= weekStart && date < weekEnd) {
      const list = byPet.get(activity.petId) ?? [];
      list.push(activity);
      byPet.set(activity.petId, list);
    }
  }

  return pets.map((pet) => ({
    petId: pet.id,
    petName: pet.name,
    activities: (byPet.get(pet.id) ?? []).sort(byDateAscending),
  }));
}

export function countActivitiesPerPetInWeek(
  pets: readonly Pet[],
  activities: readonly WeekActivity[],
  weekStart: Date,
): PetWeekCount[] {
  return groupActivitiesByPetInWeek(pets, activities, weekStart).map((group) => ({
    petId: group.petId,
    petName: group.petName,
    count: group.activities.length,
  }));
}

export function formatWeekRange(weekStart: Date): string {
  const lastDay = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + DAYS_IN_WEEK - 1);
  return `${formatDate(weekStart)} – ${formatDate(lastDay)}`;
}
