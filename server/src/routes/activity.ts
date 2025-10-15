import { Router } from 'express';
import { z } from 'zod';
import { createActivityLog, listActivityLogs } from '../repositories/activityLogRepository';

const createLogSchema = z.object({
  staffId: z.string().uuid().optional(),
  staffName: z.string().min(1),
  action: z.string().min(1),
  details: z.string().min(1),
  type: z.enum(['order', 'staff', 'inventory', 'table', 'payment', 'system']),
  orderId: z.string().uuid().optional(),
});

export const createActivityRouter = () => {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const limitParam = req.query.limit;
      const limit =
        typeof limitParam === 'string' ? Math.min(Math.max(parseInt(limitParam, 10) || 100, 1), 500) : 100;

      const logs = await listActivityLogs(limit);
      res.json(logs);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const parseResult = createLogSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const log = await createActivityLog(parseResult.data);
      res.status(201).json(log);
    } catch (error) {
      next(error);
    }
  });

  return router;
};
