import { getPool } from '../lib/database';
import { ActivityLog } from '../types';

type ActivityLogRow = {
  id: string;
  timestamp: Date | string;
  staff_id: string | null;
  staff_name: string;
  action: string;
  details: string;
  type: string;
  order_id: string | null;
};

const toIsoString = (value: Date | string): string => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return new Date(value).toISOString();
};

const mapRow = (row: ActivityLogRow): ActivityLog => ({
  id: row.id,
  timestamp: toIsoString(row.timestamp),
  staffId: row.staff_id ?? undefined,
  staffName: row.staff_name,
  action: row.action,
  details: row.details,
  type: row.type as ActivityLog['type'],
  orderId: row.order_id ?? undefined,
});

export type CreateActivityLogInput = {
  staffId?: string;
  staffName: string;
  action: string;
  details: string;
  type: ActivityLog['type'];
  orderId?: string;
};

export const listActivityLogs = async (limit = 100): Promise<ActivityLog[]> => {
  const pool = getPool();
  const { rows } = await pool.query<ActivityLogRow>(
    `SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT $1`,
    [limit]
  );
  return rows.map(mapRow);
};

export const createActivityLog = async (input: CreateActivityLogInput): Promise<ActivityLog> => {
  const pool = getPool();
  const { rows } = await pool.query<ActivityLogRow>(
    `INSERT INTO activity_logs (
      staff_id,
      staff_name,
      action,
      details,
      type,
      order_id
    ) VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [input.staffId ?? null, input.staffName, input.action, input.details, input.type, input.orderId ?? null]
  );

  return mapRow(rows[0]);
};
