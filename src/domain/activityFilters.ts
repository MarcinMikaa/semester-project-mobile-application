import type { ActivityKind, CareActivityWithPet } from './types';

export type SortDirection = 'newest' | 'oldest';

export type ActivityFilters = {
  query: string;
  petId: string | null;
  kind: ActivityKind | null;
  sort: SortDirection;
};

export const DEFAULT_ACTIVITY_FILTERS: ActivityFilters = {
  query: '',
  petId: null,
  kind: null,
  sort: 'newest',
};

export function countActiveFilters(filters: ActivityFilters): number {
  return (filters.petId === null ? 0 : 1) + (filters.kind === null ? 0 : 1);
}

export function hasActiveSearchOrFilters(filters: ActivityFilters): boolean {
  return filters.query.trim() !== '' || countActiveFilters(filters) > 0;
}

export function applyActivityFilters(
  activities: readonly CareActivityWithPet[],
  filters: ActivityFilters,
): CareActivityWithPet[] {
  const query = filters.query.trim().toLowerCase();

  const filtered = activities.filter(
    (activity) =>
      (filters.petId === null || activity.petId === filters.petId) &&
      (filters.kind === null || activity.kind === filters.kind) &&
      (query === '' || activity.description.toLowerCase().includes(query)),
  );

  const direction = filters.sort === 'newest' ? -1 : 1;
  return filtered.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -direction : direction;
    return a.id < b.id ? -1 : 1;
  });
}
