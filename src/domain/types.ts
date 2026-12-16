export const ACTIVITY_KINDS = ['feeding', 'walk', 'vet_visit', 'medication', 'grooming', 'other'] as const;

export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export const ACTIVITY_KIND_LABELS: Record<ActivityKind, string> = {
  feeding: 'Karmienie',
  walk: 'Spacer',
  vet_visit: 'Wizyta u weterynarza',
  medication: 'Leki',
  grooming: 'Pielęgnacja',
  other: 'Inne',
};

export function isActivityKind(value: string): value is ActivityKind {
  return (ACTIVITY_KINDS as readonly string[]).includes(value);
}

export const ACTIVITY_STATUSES = ['done', 'planned'] as const;

export type ActivityStatus = (typeof ACTIVITY_STATUSES)[number];

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  done: 'Wykonana',
  planned: 'Zaplanowana',
};

export function isActivityStatus(value: string): value is ActivityStatus {
  return (ACTIVITY_STATUSES as readonly string[]).includes(value);
}

export type Pet = {
  id: string;
  name: string;
  species: string;
};

export type CareActivity = {
  id: string;
  petId: string;
  kind: ActivityKind;
  date: string;
  description: string;
  status: ActivityStatus;
};

export type CareActivityWithPet = CareActivity & {
  petName: string;
};

export type PetInput = {
  name: string;
  species: string;
};

export type ActivityInput = {
  petId: string;
  kind: ActivityKind | null;
  date: Date | null;
  description: string;
  status: ActivityStatus;
};
