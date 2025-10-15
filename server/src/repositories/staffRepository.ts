import { getPool } from '../lib/database';
import { Staff } from '../types';

type StaffRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  hourly_rate: number | null;
  is_active: boolean;
  hire_date: Date | string;
  pin: string;
  password_hash: string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

const toIsoString = (value: Date | string): string => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return new Date(value).toISOString();
};

const mapRowToStaff = (row: StaffRow): Staff => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone ?? undefined,
  role: row.role as Staff['role'],
  hourlyRate: row.hourly_rate ?? undefined,
  isActive: row.is_active,
  hireDate: toIsoString(row.hire_date),
  pin: row.pin,
  createdAt: toIsoString(row.created_at),
  updatedAt: toIsoString(row.updated_at),
});

export type CreateStaffInput = {
  name: string;
  email: string;
  phone?: string;
  role: Staff['role'];
  hourlyRate?: number;
  hireDate?: string;
  pin: string;
  isActive?: boolean;
};

export type UpdateStaffInput = Partial<CreateStaffInput>;

export const listStaff = async (): Promise<Staff[]> => {
  const pool = getPool();
  const { rows } = await pool.query<StaffRow>(`SELECT * FROM staff ORDER BY name`);
  return rows.map(mapRowToStaff);
};

export const getStaffById = async (id: string): Promise<Staff | null> => {
  const pool = getPool();
  const { rows } = await pool.query<StaffRow>(`SELECT * FROM staff WHERE id = $1`, [id]);
  if (rows.length === 0) {
    return null;
  }
  return mapRowToStaff(rows[0]);
};

export const createStaff = async (input: CreateStaffInput): Promise<Staff> => {
  const pool = getPool();
  const { rows } = await pool.query<StaffRow>(
    `INSERT INTO staff (
      name,
      email,
      phone,
      role,
      hourly_rate,
      is_active,
      hire_date,
      pin
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      input.name,
      input.email,
      input.phone ?? null,
      input.role,
      input.hourlyRate ?? null,
      input.isActive ?? true,
      input.hireDate ?? new Date().toISOString(),
      input.pin,
    ]
  );

  return mapRowToStaff(rows[0]);
};

export const updateStaff = async (id: string, updates: UpdateStaffInput): Promise<Staff | null> => {
  const assignments: string[] = [];
  const values: unknown[] = [];

  const addAssignment = (column: string, value: unknown) => {
    values.push(value);
    assignments.push(`${column} = $${values.length}`);
  };

  if (updates.name !== undefined) {
    addAssignment('name', updates.name);
  }
  if (updates.email !== undefined) {
    addAssignment('email', updates.email);
  }
  if (updates.phone !== undefined) {
    addAssignment('phone', updates.phone ?? null);
  }
  if (updates.role !== undefined) {
    addAssignment('role', updates.role);
  }
  if (updates.hourlyRate !== undefined) {
    addAssignment('hourly_rate', updates.hourlyRate ?? null);
  }
  if (updates.isActive !== undefined) {
    addAssignment('is_active', updates.isActive);
  }
  if (updates.hireDate !== undefined) {
    addAssignment('hire_date', updates.hireDate);
  }
  if (updates.pin !== undefined) {
    addAssignment('pin', updates.pin);
  }

  if (assignments.length === 0) {
    return getStaffById(id);
  }

  assignments.push(`updated_at = NOW()`);

  const pool = getPool();
  const { rows } = await pool.query<StaffRow>(
    `UPDATE staff
     SET ${assignments.join(', ')}
     WHERE id = $${values.length + 1}
     RETURNING *`,
    [...values, id]
  );

  if (rows.length === 0) {
    return null;
  }
  return mapRowToStaff(rows[0]);
};

export const deactivateStaff = async (id: string): Promise<Staff | null> => {
  return updateStaff(id, { isActive: false });
};
