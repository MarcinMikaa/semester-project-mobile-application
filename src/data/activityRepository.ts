import type { SQLiteDatabase } from 'expo-sqlite';
import { isActivityStatus, type ActivityKind, type CareActivity, type CareActivityWithPet } from '../domain/types';

type ActivityRow = {
  id: string;
  pet_id: string;
  kind: string;
  date: string;
  description: string;
  status: string;
  pet_name: string;
};

function toActivity(row: ActivityRow): CareActivityWithPet {
  return {
    id: row.id,
    petId: row.pet_id,
    kind: row.kind as ActivityKind,
    date: row.date,
    description: row.description,
    status: isActivityStatus(row.status) ? row.status : 'done',
    petName: row.pet_name,
  };
}

const SELECT_WITH_PET = `
  SELECT a.id, a.pet_id, a.kind, a.date, a.description, a.status, p.name AS pet_name
  FROM care_activities a
  JOIN pets p ON p.id = a.pet_id
`;

export type ActivityRepository = {
  getAll(): Promise<CareActivityWithPet[]>;
  getById(id: string): Promise<CareActivityWithPet | null>;
  insert(activity: CareActivity): Promise<void>;
  update(activity: CareActivity): Promise<boolean>;
  delete(id: string): Promise<boolean>;
  countByPet(petId: string): Promise<number>;
};

export function createActivityRepository(db: SQLiteDatabase): ActivityRepository {
  return {
    async getAll() {
      const rows = await db.getAllAsync<ActivityRow>(`${SELECT_WITH_PET} ORDER BY a.date DESC`);
      return rows.map(toActivity);
    },

    async getById(id) {
      const row = await db.getFirstAsync<ActivityRow>(`${SELECT_WITH_PET} WHERE a.id = ?`, id);
      return row ? toActivity(row) : null;
    },

    async insert(activity) {
      await db.runAsync(
        'INSERT INTO care_activities (id, pet_id, kind, date, description, status) VALUES (?, ?, ?, ?, ?, ?)',
        activity.id,
        activity.petId,
        activity.kind,
        activity.date,
        activity.description,
        activity.status,
      );
    },

    async update(activity) {
      const result = await db.runAsync(
        'UPDATE care_activities SET pet_id = ?, kind = ?, date = ?, description = ?, status = ? WHERE id = ?',
        activity.petId,
        activity.kind,
        activity.date,
        activity.description,
        activity.status,
        activity.id,
      );
      return result.changes > 0;
    },

    async delete(id) {
      const result = await db.runAsync('DELETE FROM care_activities WHERE id = ?', id);
      return result.changes > 0;
    },

    async countByPet(petId) {
      const row = await db.getFirstAsync<{ count: number }>(
        'SELECT COUNT(*) AS count FROM care_activities WHERE pet_id = ?',
        petId,
      );
      return row?.count ?? 0;
    },
  };
}
