"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createShiftRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const shiftRepository_1 = require("../repositories/shiftRepository");
const statusSchema = zod_1.z.enum(['clocked-in', 'on-break', 'clocked-out']).optional();
const createShiftRouter = () => {
    const router = (0, express_1.Router)();
    router.get('/', async (req, res, next) => {
        try {
            const statusParam = Array.isArray(req.query.status) ? req.query.status[0] : req.query.status;
            const status = statusParam ? statusSchema.parse(statusParam) : undefined;
            const shifts = await (0, shiftRepository_1.listShiftLogs)(status);
            res.json(shifts);
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                return res.status(400).json({ error: error.flatten() });
            }
            next(error);
        }
    });
    return router;
};
exports.createShiftRouter = createShiftRouter;
//# sourceMappingURL=shifts.js.map