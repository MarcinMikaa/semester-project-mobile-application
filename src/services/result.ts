import type { ValidationErrors } from '../domain/validation';

export type ServiceResult<T, Field extends string> =
  | { ok: true; value: T }
  | { ok: false; errors: ValidationErrors<Field | 'form'> };

export type ActionResult = ServiceResult<null, never>;

export const SAVE_FAILED_MESSAGE = 'Nie udało się zapisać. Spróbuj ponownie.';
export const DELETE_FAILED_MESSAGE = 'Nie udało się usunąć. Spróbuj ponownie.';