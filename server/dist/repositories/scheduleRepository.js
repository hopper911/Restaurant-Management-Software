"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteTimeOffRequest = exports.updateTimeOffRequest = exports.createTimeOffRequest = exports.listTimeOffRequests = exports.deleteScheduledShift = exports.updateScheduledShift = exports.createScheduledShift = exports.listScheduledShifts = void 0;
const database_1 = require("../lib/database");
const toIsoDate = (value) => {
    if (value instanceof Date) {
        return value.toISOString();
    }
    return new Date(value).toISOString();
};
const mapShiftRow = (row) => ({
    id: row.id,
    staffId: row.staff_id,
    staffName: row.staff_name ?? 'Unknown',
    staffRole: (row.staff_role ?? 'counter'),
    date: toIsoDate(row.date),
    shiftType: row.shift_type,
    startTime: row.start_time,
    endTime: row.end_time,
    notes: row.notes ?? undefined,
    createdAt: toIsoDate(row.created_at),
});
const mapTimeOffRow = (row) => ({
    id: row.id,
    staffId: row.staff_id,
    staffName: row.staff_name ?? 'Unknown',
    startDate: toIsoDate(row.start_date),
    endDate: toIsoDate(row.end_date),
    reason: row.reason,
    status: row.status,
    requestedAt: toIsoDate(row.requested_at),
});
const listScheduledShifts = async () => {
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`SELECT ss.*, s.name AS staff_name, s.role AS staff_role
     FROM scheduled_shifts ss
     LEFT JOIN staff s ON s.id = ss.staff_id
     ORDER BY ss.date ASC, ss.start_time ASC`);
    return rows.map(mapShiftRow);
};
exports.listScheduledShifts = listScheduledShifts;
const createScheduledShift = async (input) => {
    return (0, database_1.withTransaction)(async (client) => {
        const { rows } = await client.query(`INSERT INTO scheduled_shifts (
        staff_id,
        date,
        shift_type,
        start_time,
        end_time,
        notes
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`, [input.staffId, input.date, input.shiftType, input.startTime, input.endTime, input.notes ?? null]);
        const shift = rows[0];
        const staffResult = await client.query(`SELECT name, role FROM staff WHERE id = $1`, [shift.staff_id]);
        return mapShiftRow({
            ...shift,
            staff_name: staffResult.rows[0]?.name ?? null,
            staff_role: staffResult.rows[0]?.role ?? null,
        });
    });
};
exports.createScheduledShift = createScheduledShift;
const updateScheduledShift = async (id, updates) => {
    const pool = (0, database_1.getPool)();
    const existing = await pool.query(`SELECT ss.*, s.name AS staff_name, s.role AS staff_role
     FROM scheduled_shifts ss
     LEFT JOIN staff s ON s.id = ss.staff_id
     WHERE ss.id = $1`, [id]);
    if (existing.rows.length === 0) {
        return null;
    }
    const current = existing.rows[0];
    const { rows } = await pool.query(`UPDATE scheduled_shifts
     SET staff_id = $1,
         date = $2,
         shift_type = $3,
         start_time = $4,
         end_time = $5,
         notes = $6
     WHERE id = $7
     RETURNING *`, [
        updates.staffId ?? current.staff_id,
        updates.date ?? current.date,
        updates.shiftType ?? current.shift_type,
        updates.startTime ?? current.start_time,
        updates.endTime ?? current.end_time,
        updates.notes ?? current.notes,
        id,
    ]);
    const updated = rows[0];
    let staffName = current.staff_name;
    let staffRole = current.staff_role;
    if (updates.staffId && updates.staffId !== current.staff_id) {
        const staffResult = await pool.query(`SELECT name, role FROM staff WHERE id = $1`, [updates.staffId]);
        staffName = staffResult.rows[0]?.name ?? staffName;
        staffRole = staffResult.rows[0]?.role ?? staffRole;
    }
    return mapShiftRow({
        ...updated,
        staff_name: staffName,
        staff_role: staffRole,
    });
};
exports.updateScheduledShift = updateScheduledShift;
const deleteScheduledShift = async (id) => {
    const pool = (0, database_1.getPool)();
    const result = await pool.query(`DELETE FROM scheduled_shifts WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
};
exports.deleteScheduledShift = deleteScheduledShift;
const listTimeOffRequests = async () => {
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`SELECT tor.*, s.name AS staff_name
     FROM time_off_requests tor
     LEFT JOIN staff s ON s.id = tor.staff_id
     ORDER BY tor.requested_at DESC`);
    return rows.map(mapTimeOffRow);
};
exports.listTimeOffRequests = listTimeOffRequests;
const createTimeOffRequest = async (input) => {
    return (0, database_1.withTransaction)(async (client) => {
        const { rows } = await client.query(`INSERT INTO time_off_requests (
        staff_id,
        start_date,
        end_date,
        reason,
        status
      ) VALUES ($1, $2, $3, $4, $5)
      RETURNING *`, [input.staffId, input.startDate, input.endDate, input.reason, input.status ?? 'pending']);
        const timeOff = rows[0];
        const staffResult = await client.query(`SELECT name FROM staff WHERE id = $1`, [timeOff.staff_id]);
        return mapTimeOffRow({
            ...timeOff,
            staff_name: staffResult.rows[0]?.name ?? null,
        });
    });
};
exports.createTimeOffRequest = createTimeOffRequest;
const updateTimeOffRequest = async (id, updates) => {
    const pool = (0, database_1.getPool)();
    const existing = await pool.query(`SELECT tor.*, s.name AS staff_name
     FROM time_off_requests tor
     LEFT JOIN staff s ON s.id = tor.staff_id
     WHERE tor.id = $1`, [id]);
    if (existing.rows.length === 0) {
        return null;
    }
    const current = existing.rows[0];
    const { rows } = await pool.query(`UPDATE time_off_requests
     SET staff_id = $1,
         start_date = $2,
         end_date = $3,
         reason = $4,
         status = $5
     WHERE id = $6
     RETURNING *`, [
        updates.staffId ?? current.staff_id,
        updates.startDate ?? current.start_date,
        updates.endDate ?? current.end_date,
        updates.reason ?? current.reason,
        updates.status ?? current.status,
        id,
    ]);
    const updated = rows[0];
    let staffName = current.staff_name;
    if (updates.staffId && updates.staffId !== current.staff_id) {
        const staffResult = await pool.query(`SELECT name FROM staff WHERE id = $1`, [updates.staffId]);
        staffName = staffResult.rows[0]?.name ?? staffName;
    }
    return mapTimeOffRow({
        ...updated,
        staff_name: staffName,
    });
};
exports.updateTimeOffRequest = updateTimeOffRequest;
const deleteTimeOffRequest = async (id) => {
    const pool = (0, database_1.getPool)();
    const result = await pool.query(`DELETE FROM time_off_requests WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
};
exports.deleteTimeOffRequest = deleteTimeOffRequest;
//# sourceMappingURL=scheduleRepository.js.map