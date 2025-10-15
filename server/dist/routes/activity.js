"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createActivityRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const activityLogRepository_1 = require("../repositories/activityLogRepository");
const createLogSchema = zod_1.z.object({
    staffId: zod_1.z.string().uuid().optional(),
    staffName: zod_1.z.string().min(1),
    action: zod_1.z.string().min(1),
    details: zod_1.z.string().min(1),
    type: zod_1.z.enum(['order', 'staff', 'inventory', 'table', 'payment', 'system']),
    orderId: zod_1.z.string().uuid().optional(),
});
const createActivityRouter = () => {
    const router = (0, express_1.Router)();
    router.get('/', async (req, res, next) => {
        try {
            const limitParam = req.query.limit;
            const limit = typeof limitParam === 'string' ? Math.min(Math.max(parseInt(limitParam, 10) || 100, 1), 500) : 100;
            const logs = await (0, activityLogRepository_1.listActivityLogs)(limit);
            res.json(logs);
        }
        catch (error) {
            next(error);
        }
    });
    router.post('/', async (req, res, next) => {
        try {
            const parseResult = createLogSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const log = await (0, activityLogRepository_1.createActivityLog)(parseResult.data);
            res.status(201).json(log);
        }
        catch (error) {
            next(error);
        }
    });
    return router;
};
exports.createActivityRouter = createActivityRouter;
//# sourceMappingURL=activity.js.map