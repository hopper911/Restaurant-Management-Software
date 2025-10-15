"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createActivityLog = exports.listActivityLogs = void 0;
const database_1 = require("../lib/database");
const toIsoString = (value) => {
    if (value instanceof Date) {
        return value.toISOString();
    }
    return new Date(value).toISOString();
};
const mapRow = (row) => ({
    id: row.id,
    timestamp: toIsoString(row.timestamp),
    staffId: row.staff_id ?? undefined,
    staffName: row.staff_name,
    action: row.action,
    details: row.details,
    type: row.type,
    orderId: row.order_id ?? undefined,
});
const listActivityLogs = async (limit = 100) => {
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT $1`, [limit]);
    return rows.map(mapRow);
};
exports.listActivityLogs = listActivityLogs;
const createActivityLog = async (input) => {
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`INSERT INTO activity_logs (
      staff_id,
      staff_name,
      action,
      details,
      type,
      order_id
    ) VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`, [input.staffId ?? null, input.staffName, input.action, input.details, input.type, input.orderId ?? null]);
    return mapRow(rows[0]);
};
exports.createActivityLog = createActivityLog;
//# sourceMappingURL=activityLogRepository.js.map