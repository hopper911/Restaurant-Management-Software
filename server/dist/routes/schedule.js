"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createScheduleRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const scheduleRepository_1 = require("../repositories/scheduleRepository");
const shiftSchema = zod_1.z.object({
    staffId: zod_1.z.string().uuid(),
    date: zod_1.z.string().min(1),
    shiftType: zod_1.z.enum(['morning', 'afternoon', 'evening', 'full-day']),
    startTime: zod_1.z.string().min(1),
    endTime: zod_1.z.string().min(1),
    notes: zod_1.z.string().optional(),
});
const shiftUpdateSchema = shiftSchema.partial().refine((value) => Object.keys(value).length > 0, {
    message: 'No fields provided for update',
});
const timeOffSchema = zod_1.z.object({
    staffId: zod_1.z.string().uuid(),
    startDate: zod_1.z.string().min(1),
    endDate: zod_1.z.string().min(1),
    reason: zod_1.z.string().min(1),
    status: zod_1.z.enum(['pending', 'approved', 'denied']).optional(),
});
const timeOffUpdateSchema = timeOffSchema.partial().refine((value) => Object.keys(value).length > 0, {
    message: 'No fields provided for update',
});
const createScheduleRouter = () => {
    const router = (0, express_1.Router)();
    router.get('/shifts', async (_req, res, next) => {
        try {
            const shifts = await (0, scheduleRepository_1.listScheduledShifts)();
            res.json(shifts);
        }
        catch (error) {
            next(error);
        }
    });
    router.post('/shifts', async (req, res, next) => {
        try {
            const parseResult = shiftSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const shift = await (0, scheduleRepository_1.createScheduledShift)(parseResult.data);
            res.status(201).json(shift);
        }
        catch (error) {
            next(error);
        }
    });
    router.put('/shifts/:id', async (req, res, next) => {
        try {
            const parseResult = shiftUpdateSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const shift = await (0, scheduleRepository_1.updateScheduledShift)(req.params.id, parseResult.data);
            if (!shift) {
                return res.status(404).json({ error: 'Scheduled shift not found' });
            }
            res.json(shift);
        }
        catch (error) {
            next(error);
        }
    });
    router.delete('/shifts/:id', async (req, res, next) => {
        try {
            const deleted = await (0, scheduleRepository_1.deleteScheduledShift)(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Scheduled shift not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            next(error);
        }
    });
    router.get('/time-off', async (_req, res, next) => {
        try {
            const requests = await (0, scheduleRepository_1.listTimeOffRequests)();
            res.json(requests);
        }
        catch (error) {
            next(error);
        }
    });
    router.post('/time-off', async (req, res, next) => {
        try {
            const parseResult = timeOffSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const request = await (0, scheduleRepository_1.createTimeOffRequest)(parseResult.data);
            res.status(201).json(request);
        }
        catch (error) {
            next(error);
        }
    });
    router.put('/time-off/:id', async (req, res, next) => {
        try {
            const parseResult = timeOffUpdateSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const request = await (0, scheduleRepository_1.updateTimeOffRequest)(req.params.id, parseResult.data);
            if (!request) {
                return res.status(404).json({ error: 'Time-off request not found' });
            }
            res.json(request);
        }
        catch (error) {
            next(error);
        }
    });
    router.delete('/time-off/:id', async (req, res, next) => {
        try {
            const deleted = await (0, scheduleRepository_1.deleteTimeOffRequest)(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Time-off request not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            next(error);
        }
    });
    return router;
};
exports.createScheduleRouter = createScheduleRouter;
//# sourceMappingURL=schedule.js.map