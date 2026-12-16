import { describe, expect, it, jest } from '@jest/globals';
import type { ActivityInput } from '../../domain/types';
import { createFakeRepositories, createSequentialIds } from '../../test-utils/fakeRepositories';
import { ACTIVITY_NOT_FOUND_MESSAGE, createActivityService } from '../activityService';
import { SAVE_FAILED_MESSAGE } from '../result';

const NOW = new Date(2026, 10, 18, 12, 0);

async function setup() {
  const repos = createFakeRepositories();
  await repos.petRepository.insert({ id: 'burek', name: 'Burek', species: 'pies' });
  await repos.petRepository.insert({ id: 'mruczek', name: 'Mruczek', species: 'kot' });
  const service = createActivityService(
    repos.activityRepository,
    repos.petRepository,
    createSequentialIds(),
    () => NOW,
  );
  return { ...repos, service };
}

const input = (overrides: Partial<ActivityInput> = {}): ActivityInput => ({
  petId: 'burek',
  kind: 'walk',
  date: new Date(2026, 10, 18, 8, 0),
  description: '  Spacer w parku  ',
  status: 'done',
  ...overrides,
});

describe('activityService.create', () => {
  it('zapisuje poprawną czynność z obciętym opisem i datą w UTC', async () => {
    const { service, activities } = await setup();

    const result = await service.create(input());

    expect(result.ok).toBe(true);
    expect(activities.get('id-1')).toEqual({
      id: 'id-1',
      petId: 'burek',
      kind: 'walk',
      date: new Date(2026, 10, 18, 8, 0).toISOString(),
      description: 'Spacer w parku',
      status: 'done',
    });
  });

  it('zapisuje zaplanowaną czynność z terminem w przyszłości', async () => {
    const { service, activities } = await setup();

    const result = await service.create(input({ status: 'planned', date: new Date(2026, 10, 25, 9, 0) }));

    expect(result.ok).toBe(true);
    expect(activities.get('id-1')?.status).toBe('planned');
  });

  it('nie zapisuje czynności bez rodzaju (MOB-029-BR-01)', async () => {
    const { service, activities } = await setup();

    const result = await service.create(input({ kind: null }));

    expect(result).toEqual({ ok: false, errors: { kind: 'Wybierz rodzaj czynności.' } });
    expect(activities.size).toBe(0);
  });

  it('nie zapisuje czynności dla nieistniejącego zwierzęcia (MOB-029-BR-04)', async () => {
    const { service, activities } = await setup();

    const result = await service.create(input({ petId: 'nie-ma' }));

    expect(result).toEqual({ ok: false, errors: { petId: 'Wybrane zwierzę nie istnieje.' } });
    expect(activities.size).toBe(0);
  });

  it('przy błędzie bazy zwraca komunikat zamiast rzucać wyjątek', async () => {
    const { service, activityRepository } = await setup();
    jest.spyOn(activityRepository, 'insert').mockRejectedValue(new Error('disk I/O error'));
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const result = await service.create(input());

    expect(result).toEqual({ ok: false, errors: { form: SAVE_FAILED_MESSAGE } });
  });
});

describe('activityService.update', () => {
  it('zmienia istniejącą czynność i nie tworzy duplikatu', async () => {
    const { service, activities } = await setup();
    await service.create(input());

    const result = await service.update('id-1', input({ petId: 'mruczek', kind: 'feeding', description: 'Karma mokra' }));

    expect(result.ok).toBe(true);
    expect(activities.size).toBe(1);
    expect(activities.get('id-1')).toMatchObject({ petId: 'mruczek', kind: 'feeding', description: 'Karma mokra' });
  });

  it('zwraca komunikat, gdy czynności już nie ma', async () => {
    const { service, activities } = await setup();

    const result = await service.update('nie-ma', input());

    expect(result).toEqual({ ok: false, errors: { form: ACTIVITY_NOT_FOUND_MESSAGE } });
    expect(activities.size).toBe(0);
  });

  it('przy edycji też odrzuca datę z przyszłości', async () => {
    const { service, activities } = await setup();
    await service.create(input());

    const result = await service.update('id-1', input({ date: new Date(2026, 10, 18, 12, 1) }));

    expect(result.ok).toBe(false);
    expect(activities.get('id-1')?.description).toBe('Spacer w parku');
  });
});

describe('activityService.remove', () => {
  it('usuwa czynność, a drugie usunięcie zwraca komunikat o braku rekordu', async () => {
    const { service, activities } = await setup();
    await service.create(input());

    expect(await service.remove('id-1')).toEqual({ ok: true, value: null });
    expect(activities.size).toBe(0);
    expect(await service.remove('id-1')).toEqual({ ok: false, errors: { form: ACTIVITY_NOT_FOUND_MESSAGE } });
  });
});

describe('activityService.markDone', () => {
  it('oznacza zaplanowaną czynność jako wykonaną, a termin z przyszłości zamienia na "teraz"', async () => {
    const { service, activities } = await setup();
    await service.create(input({ status: 'planned', date: new Date(2026, 10, 20, 9, 0) }));

    expect(await service.markDone('id-1')).toEqual({ ok: true, value: null });
    expect(activities.get('id-1')).toMatchObject({ status: 'done', date: NOW.toISOString() });
  });

  it('zwraca komunikat, gdy czynności już nie ma', async () => {
    const { service } = await setup();

    expect(await service.markDone('brak')).toEqual({ ok: false, errors: { form: ACTIVITY_NOT_FOUND_MESSAGE } });
  });
});
