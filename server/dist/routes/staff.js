"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createStaffRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const staffRepository_1 = require("../repositories/staffRepository");
const createStaffSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    email: zod_1.z.string().email(),
    phone: zod_1.z.string().min(1).optional(),
    role: zod_1.z.enum(['admin', 'manager', 'counter', 'kitchen']),
    hourlyRate: zod_1.z.number().nonnegative().optional(),
    hireDate: zod_1.z.string().datetime().optional(),
    pin: zod_1.z.string().min(4),
    isActive: zod_1.z.boolean().optional(),
});
const updateStaffSchema = createStaffSchema.partial();
const createStaffRouter = () => {
    const router = (0, express_1.Router)();
    router.get('/', async (_req, res, next) => {
        try {
            const staff = await (0, staffRepository_1.listStaff)();
            res.json(staff);
        }
        catch (error) {
            next(error);
        }
    });
    router.get('/:id', async (req, res, next) => {
        try {
            const staffMember = await (0, staffRepository_1.getStaffById)(req.params.id);
            if (!staffMember) {
                return res.status(404).json({ error: 'Staff member not found' });
            }
            res.json(staffMember);
        }
        catch (error) {
            next(error);
        }
    });
    router.post('/', async (req, res, next) => {
        try {
            const parseResult = createStaffSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const staffMember = await (0, staffRepository_1.createStaff)(parseResult.data);
            res.status(201).json(staffMember);
        }
        catch (error) {
            next(error);
        }
    });
    router.put('/:id', async (req, res, next) => {
        try {
            const parseResult = updateStaffSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const data = parseResult.data;
            if (Object.keys(data).length === 0) {
                return res.status(400).json({ error: 'No fields provided for update' });
            }
            const staffMember = await (0, staffRepository_1.updateStaff)(req.params.id, data);
            if (!staffMember) {
                return res.status(404).json({ error: 'Staff member not found' });
            }
            res.json(staffMember);
        }
        catch (error) {
            next(error);
        }
    });
    router.delete('/:id', async (req, res, next) => {
        try {
            const staffMember = await (0, staffRepository_1.deactivateStaff)(req.params.id);
            if (!staffMember) {
                return res.status(404).json({ error: 'Staff member not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            next(error);
        }
    });
    return router;
};
exports.createStaffRouter = createStaffRouter;
//# sourceMappingURL=staff.js.map