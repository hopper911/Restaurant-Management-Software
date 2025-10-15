"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listShiftLogs = void 0;
const database_1 = require("../lib/database");
const toIsoString = (value) => {
    if (!value) {
        return undefined;
    }
    if (value instanceof Date) {
        return value.toISOString();
    }
    return new Date(value).toISOString();
};
const computeTotalHours = (clockIn, clockOut) => {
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
const mapRowToShift = (row) => {
    const clockIn = toIsoString(row.clock_in);
    const clockOut = toIsoString(row.clock_out);
    return {
        id: row.id,
        staffId: row.staff_id,
        staffName: row.staff_name ?? 'Unknown Staff',
        clockIn,
        clockOut,
        status: row.status,
        ordersServed: row.orders_served ?? undefined,
        totalSales: row.total_sales ?? undefined,
        totalHours: computeTotalHours(clockIn, clockOut),
        breaks: [],
    };
};
const listShiftLogs = async (status) => {
    const pool = (0, database_1.getPool)();
    if (status) {
        const { rows } = await pool.query(`SELECT sl.*, s.name AS staff_name
       FROM shift_logs sl
       LEFT JOIN staff s ON s.id = sl.staff_id
       WHERE sl.status = $1
       ORDER BY sl.clock_in DESC`, [status]);
        return rows.map(mapRowToShift);
    }
    const { rows } = await pool.query(`SELECT sl.*, s.name AS staff_name
     FROM shift_logs sl
     LEFT JOIN staff s ON s.id = sl.staff_id
     ORDER BY sl.clock_in DESC`);
    return rows.map(mapRowToShift);
};
exports.listShiftLogs = listShiftLogs;
//# sourceMappingURL=shiftRepository.js.map