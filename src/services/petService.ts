import { randomUUID } from 'expo-crypto';
import type { ActivityRepository } from '../data/activityRepository';
import type { PetRepository } from '../data/petRepository';
import type { Pet, PetInput } from '../domain/types';
import { hasErrors, validatePet } from '../domain/validation';
import { DELETE_FAILED_MESSAGE, SAVE_FAILED_MESSAGE, type ActionResult, type ServiceResult } from './result';

const PET_NOT_FOUND_MESSAGE = 'Nie znaleziono zwierzęcia.';

export type PetService = {
  getAll(): Promise<Pet[]>;
  getById(id: string): Promise<Pet | null>;
  create(input: PetInput): Promise<ServiceResult<Pet, keyof PetInput>>;
  update(id: string, input: PetInput): Promise<ServiceResult<Pet, keyof PetInput>>;
  remove(id: string): Promise<ActionResult>;
};

function formatActivityCount(count: number): string {
  return count === 1 ? '1 czynność' : `${count} czynności`;
}

export function createPetService(
  repository: PetRepository,
  activities: Pick<ActivityRepository, 'countByPet'>,
  generateId: () => string = randomUUID,
): PetService {
  return {
    getAll: () => repository.getAll(),

    getById: (id) => repository.getById(id),

    async create(input) {
      const errors = validatePet(input);
      if (hasErrors(errors)) return { ok: false, errors };

      const pet: Pet = {
        id: generateId(),
        name: input.name.trim(),
        species: input.species.trim(),
      };

      try {
        await repository.insert(pet);
        return { ok: true, value: pet };
      } catch (error) {
        console.error('Nie udało się zapisać zwierzęcia', error);
        return { ok: false, errors: { form: SAVE_FAILED_MESSAGE } };
      }
    },

    async update(id, input) {
      const errors = validatePet(input);
      if (hasErrors(errors)) return { ok: false, errors };

      try {
        const existing = await repository.getById(id);
        if (!existing) {
          return { ok: false, errors: { form: PET_NOT_FOUND_MESSAGE } };
        }

        const pet: Pet = { id, name: input.name.trim(), species: input.species.trim() };
        await repository.update(pet);
        return { ok: true, value: pet };
      } catch (error) {
        console.error('Nie udało się zaktualizować zwierzęcia', error);
        return { ok: false, errors: { form: SAVE_FAILED_MESSAGE } };
      }
    },

    async remove(id) {
      try {
        const pet = await repository.getById(id);
        if (!pet) {
          return { ok: false, errors: { form: PET_NOT_FOUND_MESSAGE } };
        }

        const activityCount = await activities.countByPet(id);
        if (activityCount > 0) {
          return {
            ok: false,
            errors: {
              form: `Nie można usunąć zwierzęcia ${pet.name}, bo ma ${formatActivityCount(activityCount)}. Najpierw usuń jego czynności.`,
            },
          };
        }

        const deleted = await repository.delete(id);
        if (!deleted) {
          return { ok: false, errors: { form: PET_NOT_FOUND_MESSAGE } };
        }
        return { ok: true, value: null };
      } catch (error) {
        console.error('Nie udało się usunąć zwierzęcia', error);
        return { ok: false, errors: { form: DELETE_FAILED_MESSAGE } };
      }
    },
  };
}
