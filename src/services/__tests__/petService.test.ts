import { describe, expect, it } from '@jest/globals';
import { createFakeRepositories, createSequentialIds } from '../../test-utils/fakeRepositories';
import { createActivityService } from '../activityService';
import { createPetService } from '../petService';

const NOW = new Date(2026, 10, 18, 12, 0);

async function setup() {
  const repos = createFakeRepositories();
  const ids = createSequentialIds();
  const pets = createPetService(repos.petRepository, repos.activityRepository, ids);
  const activities = createActivityService(repos.activityRepository, repos.petRepository, ids, () => NOW);
  return { ...repos, petService: pets, activityService: activities };
}

async function addActivity(service: Awaited<ReturnType<typeof setup>>['activityService'], petId: string) {
  const result = await service.create({
    petId,
    kind: 'walk',
    date: new Date(2026, 10, 18, 8, 0),
    description: 'Spacer',
    status: 'done',
  });
  if (!result.ok) throw new Error('Nie udało się przygotować danych testu');
  return result.value.id;
}

describe('petService.create i update (MOB-029-FR-02)', () => {
  it('zapisuje zwierzę z obciętymi spacjami i pozwala je edytować', async () => {
    const { petService, pets } = await setup();

    const created = await petService.create({ name: '  Burek ', species: 'pies ' });
    expect(created).toEqual({ ok: true, value: { id: 'id-1', name: 'Burek', species: 'pies' } });

    await petService.update('id-1', { name: 'Burek II', species: 'pies' });
    expect(pets.get('id-1')?.name).toBe('Burek II');
  });

  it('nie zapisuje zwierzęcia z pustym imieniem', async () => {
    const { petService, pets } = await setup();

    const result = await petService.create({ name: ' ', species: 'pies' });

    expect(result.ok).toBe(false);
    expect(pets.size).toBe(0);
  });
});

describe('petService.remove: blokada usuwania (MOB-029-BR-04)', () => {
  it('blokuje usunięcie zwierzęcia, które ma czynności, i podaje ich liczbę (test negatywny)', async () => {
    const { petService, activityService, pets } = await setup();
    await petService.create({ name: 'Burek', species: 'pies' });
    await addActivity(activityService, 'id-1');
    await addActivity(activityService, 'id-1');

    const result = await petService.remove('id-1');

    expect(result).toEqual({
      ok: false,
      errors: { form: 'Nie można usunąć zwierzęcia Burek, bo ma 2 czynności. Najpierw usuń jego czynności.' },
    });
    expect(pets.has('id-1')).toBe(true);
  });

  it('usuwa zwierzę bez czynności (test pozytywny)', async () => {
    const { petService, pets } = await setup();
    await petService.create({ name: 'Mruczek', species: 'kot' });

    expect(await petService.remove('id-1')).toEqual({ ok: true, value: null });
    expect(pets.has('id-1')).toBe(false);
  });

  it('pozwala usunąć zwierzę zaraz po usunięciu jego ostatniej czynności (granica)', async () => {
    const { petService, activityService, pets } = await setup();
    await petService.create({ name: 'Burek', species: 'pies' });
    const activityId = await addActivity(activityService, 'id-1');

    const blocked = await petService.remove('id-1');
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.errors.form).toContain('ma 1 czynność.');

    await activityService.remove(activityId);

    expect(await petService.remove('id-1')).toEqual({ ok: true, value: null });
    expect(pets.size).toBe(0);
  });
});
