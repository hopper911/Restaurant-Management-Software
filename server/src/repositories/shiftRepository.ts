import { getPool } from '../lib/database';
import { Shift } from '../types';

type ShiftRow = {
  id: string;
  staff_id: string;
  clock_in: Date | string;
  clock_out: Date | string | null;
  status: string;
  orders_served: number | null;
  total_sales: number | null;
  created_at: Date | string;
  staff_name: string | null;
};

const toIsoString = (value: Date | string | null): string | undefined => {
  if (!value) {
    return undefined;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return new Date(value).toISOString();
};

const computeTotalHours = (clockIn: string, clockOut?: string): number | undefined => {
  const start = Date.parse(clockIn);
  const end = clockOut ? Date.parse(clockOut) : Date.now();
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return undefined;
  }
  const diffMs = end - start;
  if (diffMs <= 0) {
    return 0;
  }
  return diffMs / (1000 * 60 * 60);
};

const mapRowToShift = (row: ShiftRow): Shift => {
  const clockIn = toIsoString(row.clock_in)!;
  const clockOut = toIsoString(row.clock_out);

  return {
    id: row.id,
    staffId: row.staff_id,
    staffName: row.staff_name ?? 'Unknown Staff',
    clockIn,
    clockOut,
    status: row.status as Shift['status'],
    ordersServed: row.orders_served ?? undefined,
    totalSales: row.total_sales ?? undefined,
    totalHours: computeTotalHours(clockIn, clockOut),
    breaks: [],
  };
};

export const listShiftLogs = async (status?: Shift['status']): Promise<Shift[]> => {
  const pool = getPool();

  if (status) {
    const { rows } = await pool.query<ShiftRow>(
      `SELECT sl.*, s.name AS staff_name
       FROM shift_logs sl
       LEFT JOIN staff s ON s.id = sl.staff_id
       WHERE sl.status = $1
       ORDER BY sl.clock_in DESC`,
      [status]
    );
    return rows.map(mapRowToShift);
  }

  const { rows } = await pool.query<ShiftRow>(
    `SELECT sl.*, s.name AS staff_name
     FROM shift_logs sl
     LEFT JOIN staff s ON s.id = sl.staff_id
     ORDER BY sl.clock_in DESC`
  );

  return rows.map(mapRowToShift);
};
