import type { ActivityRepository } from '../data/activityRepository';
import type { PetRepository } from '../data/petRepository';
import type { CareActivity, CareActivityWithPet, Pet } from '../domain/types';

export function createFakeRepositories() {
  const pets = new Map<string, Pet>();
  const activities = new Map<string, CareActivity>();

  const withPetName = (activity: CareActivity): CareActivityWithPet => ({
    ...activity,
    petName: pets.get(activity.petId)?.name ?? '',
  });

  const petRepository: PetRepository = {
    async getAll() {
      return [...pets.values()].sort((a, b) => a.name.localeCompare(b.name));
    },
    async getById(id) {
      return pets.get(id) ?? null;
    },
    async insert(pet) {
      pets.set(pet.id, { ...pet });
    },
    async update(pet) {
      if (pets.has(pet.id)) pets.set(pet.id, { ...pet });
    },
    async delete(id) {
      return pets.delete(id);
    },
  };

  const activityRepository: ActivityRepository = {
    async getAll() {
      return [...activities.values()].sort((a, b) => (a.date < b.date ? 1 : -1)).map(withPetName);
    },
    async getById(id) {
      const activity = activities.get(id);
      return activity ? withPetName(activity) : null;
    },
    async insert(activity) {
      activities.set(activity.id, { ...activity });
    },
    async update(activity) {
      if (!activities.has(activity.id)) return false;
      activities.set(activity.id, { ...activity });
      return true;
    },
    async delete(id) {
      return activities.delete(id);
    },
    async countByPet(petId) {
      return [...activities.values()].filter((activity) => activity.petId === petId).length;
    },
  };

  return { petRepository, activityRepository, pets, activities };
}

export function createSequentialIds() {
  let next = 0;
  return () => `id-${++next}`;
}
