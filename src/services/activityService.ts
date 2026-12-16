import { randomUUID } from 'expo-crypto';
import type { ActivityRepository } from '../data/activityRepository';
import type { PetRepository } from '../data/petRepository';
import { markActivityDone } from '../domain/activityStatus';
import type { ActivityInput, CareActivity, CareActivityWithPet } from '../domain/types';
import { hasErrors, validateActivity } from '../domain/validation';
import { DELETE_FAILED_MESSAGE, SAVE_FAILED_MESSAGE, type ActionResult, type ServiceResult } from './result';

export const ACTIVITY_NOT_FOUND_MESSAGE = 'Nie znaleziono czynności. Mogła zostać usunięta.';

type ActivityResult = ServiceResult<CareActivity, keyof ActivityInput>;

export type ActivityService = {
  getAll(): Promise<CareActivityWithPet[]>;
  getById(id: string): Promise<CareActivityWithPet | null>;
  create(input: ActivityInput): Promise<ActivityResult>;
  update(id: string, input: ActivityInput): Promise<ActivityResult>;
  remove(id: string): Promise<ActionResult>;
  markDone(id: string): Promise<ActionResult>;
};

export function createActivityService(
  activities: ActivityRepository,
  pets: PetRepository,
  generateId: () => string = randomUUID,
  now: () => Date = () => new Date(),
): ActivityService {
  async function prepare(id: string, input: ActivityInput): Promise<ActivityResult> {
    const errors = validateActivity(input, now());
    if (hasErrors(errors) || input.kind === null || input.date === null) {
      return { ok: false, errors };
    }

    const pet = await pets.getById(input.petId);
    if (!pet) {
      return { ok: false, errors: { petId: 'Wybrane zwierzę nie istnieje.' } };
    }

    return {
      ok: true,
      value: {
        id,
        petId: pet.id,
        kind: input.kind,
        date: input.date.toISOString(),
        description: input.description.trim(),
        status: input.status,
      },
    };
  }

  return {
    getAll: () => activities.getAll(),

    getById: (id) => activities.getById(id),

    async create(input) {
      try {
        const prepared = await prepare(generateId(), input);
        if (!prepared.ok) return prepared;

        await activities.insert(prepared.value);
        return prepared;
      } catch (error) {
        console.error('Nie udało się zapisać czynności', error);
        return { ok: false, errors: { form: SAVE_FAILED_MESSAGE } };
      }
    },

    async update(id, input) {
      try {
        const prepared = await prepare(id, input);
        if (!prepared.ok) return prepared;

        const updated = await activities.update(prepared.value);
        if (!updated) {
          return { ok: false, errors: { form: ACTIVITY_NOT_FOUND_MESSAGE } };
        }
        return prepared;
      } catch (error) {
        console.error('Nie udało się zaktualizować czynności', error);
        return { ok: false, errors: { form: SAVE_FAILED_MESSAGE } };
      }
    },

    async remove(id) {
      try {
        const deleted = await activities.delete(id);
        if (!deleted) {
          return { ok: false, errors: { form: ACTIVITY_NOT_FOUND_MESSAGE } };
        }
        return { ok: true, value: null };
      } catch (error) {
        console.error('Nie udało się usunąć czynności', error);
        return { ok: false, errors: { form: DELETE_FAILED_MESSAGE } };
      }
    },

    async markDone(id) {
      try {
        const activity = await activities.getById(id);
        if (!activity) {
          return { ok: false, errors: { form: ACTIVITY_NOT_FOUND_MESSAGE } };
        }
        if (activity.status === 'done') {
          return { ok: true, value: null };
        }

        const updated = await activities.update(markActivityDone(activity, now()));
        if (!updated) {
          return { ok: false, errors: { form: ACTIVITY_NOT_FOUND_MESSAGE } };
        }
        return { ok: true, value: null };
      } catch (error) {
        console.error('Nie udało się oznaczyć czynności jako wykonanej', error);
        return { ok: false, errors: { form: SAVE_FAILED_MESSAGE } };
      }
    },
  };
}
