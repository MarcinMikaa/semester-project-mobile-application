import { describe, expect, it } from '@jest/globals';
import type { ActivityInput, ActivityStatus } from '../types';
import { ACTIVITY_DESCRIPTION_MAX_LENGTH, hasErrors, validateActivity, validatePet } from '../validation';

const NOW = new Date(2026, 10, 18, 12, 0);

function activityInput(overrides: Partial<ActivityInput> = {}): ActivityInput {
  return {
    petId: 'pet-1',
    kind: 'walk',
    date: new Date(2026, 10, 18, 11, 0),
    description: 'Spacer w parku',
    status: 'done',
    ...overrides,
  };
}

describe('validateActivity', () => {
  it('przyjmuje poprawną czynność', () => {
    expect(hasErrors(validateActivity(activityInput(), NOW))).toBe(false);
  });

  it('wymaga zwierzęcia, rodzaju i daty (MOB-029-BR-01)', () => {
    const errors = validateActivity(activityInput({ petId: '', kind: null, date: null }), NOW);

    expect(errors.petId).toBe('Wybierz zwierzę.');
    expect(errors.kind).toBe('Wybierz rodzaj czynności.');
    expect(errors.date).toBe('Podaj datę czynności.');
  });

  it('odrzuca datę z przyszłości, a datę równą "teraz" przyjmuje (granica)', () => {
    expect(validateActivity(activityInput({ date: NOW }), NOW).date).toBeUndefined();
    expect(validateActivity(activityInput({ date: new Date(2026, 10, 18, 12, 1) }), NOW).date).toBe(
      'Data nie może być z przyszłości.',
    );
  });

  it('przyjmuje 01.01.2000, a wcześniejszą datę odrzuca (granica)', () => {
    expect(validateActivity(activityInput({ date: new Date(2000, 0, 1, 0, 0) }), NOW).date).toBeUndefined();
    expect(validateActivity(activityInput({ date: new Date(1999, 11, 31, 23, 59) }), NOW).date).toBe(
      'Data nie może być wcześniejsza niż 01.01.2000.',
    );
  });

  it('zaplanowana: przyjmuje termin do 365 dni naprzód, dalszy odrzuca (granica)', () => {
    const plannedAt = (date: Date) => validateActivity(activityInput({ status: 'planned', date }), NOW).date;

    expect(plannedAt(new Date(2027, 10, 18, 12, 0))).toBeUndefined();
    expect(plannedAt(new Date(2027, 10, 18, 12, 1))).toBe('Termin może być najwyżej 365 dni naprzód.');
  });

  it('zaplanowana: przyjmuje termin, który już minął (czynność zaległa)', () => {
    const errors = validateActivity(activityInput({ status: 'planned', date: new Date(2026, 10, 1, 9, 0) }), NOW);

    expect(errors.date).toBeUndefined();
  });

  it('wymaga poprawnego statusu', () => {
    const errors = validateActivity(activityInput({ status: 'unknown' as unknown as ActivityStatus }), NOW);

    expect(errors.status).toBe('Wybierz, czy czynność jest wykonana, czy zaplanowana.');
  });

  it('odrzuca niepoprawną datę', () => {
    expect(validateActivity(activityInput({ date: new Date('nie-data') }), NOW).date).toBe('Podaj poprawną datę.');
  });

  it('wymaga opisu po usunięciu spacji i pilnuje limitu 500 znaków (MOB-029-BR-03)', () => {
    expect(validateActivity(activityInput({ description: '   ' }), NOW).description).toBe('Podaj opis czynności.');
    expect(
      validateActivity(activityInput({ description: 'a'.repeat(ACTIVITY_DESCRIPTION_MAX_LENGTH) }), NOW).description,
    ).toBeUndefined();
    expect(
      validateActivity(activityInput({ description: 'a'.repeat(ACTIVITY_DESCRIPTION_MAX_LENGTH + 1) }), NOW)
        .description,
    ).toBe('Opis może mieć najwyżej 500 znaków.');
  });
});

describe('validatePet', () => {
  it('przyjmuje poprawne zwierzę', () => {
    expect(hasErrors(validatePet({ name: 'Burek', species: 'pies' }))).toBe(false);
  });

  it('nie przyjmuje pustego imienia i gatunku ani samych spacji (MOB-029-BR-03)', () => {
    const errors = validatePet({ name: '  ', species: '' });

    expect(errors.name).toBe('Podaj imię zwierzęcia.');
    expect(errors.species).toBe('Podaj gatunek zwierzęcia.');
  });

  it('pilnuje limitu 50 znaków', () => {
    expect(validatePet({ name: 'a'.repeat(50), species: 'pies' }).name).toBeUndefined();
    expect(validatePet({ name: 'a'.repeat(51), species: 'pies' }).name).toBe('Imię może mieć najwyżej 50 znaków.');
  });
});
