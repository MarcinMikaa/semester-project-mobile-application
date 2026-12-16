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

export function countActivitiesPerPetInWeek(
  pets: readonly Pet[],
  activities: readonly Pick<CareActivity, 'petId' | 'date' | 'status'>[],
  weekStart: Date,
): PetWeekCount[] {
  const weekEnd = addWeeks(weekStart, 1);
  const counts = new Map<string, number>();

  for (const activity of activities) {
    if (activity.status !== 'done') continue;
    const date = new Date(activity.date);
    if (date >= weekStart && date < weekEnd) {
      counts.set(activity.petId, (counts.get(activity.petId) ?? 0) + 1);
    }
  }

  return pets.map((pet) => ({ petId: pet.id, petName: pet.name, count: counts.get(pet.id) ?? 0 }));
}

export function formatWeekRange(weekStart: Date): string {
  const lastDay = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + DAYS_IN_WEEK - 1);
  return `${formatDate(weekStart)} – ${formatDate(lastDay)}`;
}
