"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deactivateStaff = exports.updateStaff = exports.createStaff = exports.getStaffById = exports.listStaff = void 0;
const database_1 = require("../lib/database");
const toIsoString = (value) => {
    if (value instanceof Date) {
        return value.toISOString();
    }
    return new Date(value).toISOString();
};
const mapRowToStaff = (row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? undefined,
    role: row.role,
    hourlyRate: row.hourly_rate ?? undefined,
    isActive: row.is_active,
    hireDate: toIsoString(row.hire_date),
    pin: row.pin,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
});
const listStaff = async () => {
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`SELECT * FROM staff ORDER BY name`);
    return rows.map(mapRowToStaff);
};
exports.listStaff = listStaff;
const getStaffById = async (id) => {
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`SELECT * FROM staff WHERE id = $1`, [id]);
    if (rows.length === 0) {
        return null;
    }
    return mapRowToStaff(rows[0]);
};
exports.getStaffById = getStaffById;
const createStaff = async (input) => {
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`INSERT INTO staff (
      name,
      email,
      phone,
      role,
      hourly_rate,
      is_active,
      hire_date,
      pin
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`, [
        input.name,
        input.email,
        input.phone ?? null,
        input.role,
        input.hourlyRate ?? null,
        input.isActive ?? true,
        input.hireDate ?? new Date().toISOString(),
        input.pin,
    ]);
    return mapRowToStaff(rows[0]);
};
exports.createStaff = createStaff;
const updateStaff = async (id, updates) => {
    const assignments = [];
    const values = [];
    const addAssignment = (column, value) => {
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
        return (0, exports.getStaffById)(id);
    }
    assignments.push(`updated_at = NOW()`);
    const pool = (0, database_1.getPool)();
    const { rows } = await pool.query(`UPDATE staff
     SET ${assignments.join(', ')}
     WHERE id = $${values.length + 1}
     RETURNING *`, [...values, id]);
    if (rows.length === 0) {
        return null;
    }
    return mapRowToStaff(rows[0]);
};
exports.updateStaff = updateStaff;
const deactivateStaff = async (id) => {
    return (0, exports.updateStaff)(id, { isActive: false });
};
exports.deactivateStaff = deactivateStaff;
//# sourceMappingURL=staffRepository.js.map