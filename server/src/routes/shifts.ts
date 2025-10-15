import { Router } from 'express';
import { z } from 'zod';
import { listShiftLogs } from '../repositories/shiftRepository';

const statusSchema = z.enum(['clocked-in', 'on-break', 'clocked-out']).optional();

export const createShiftRouter = () => {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const statusParam = Array.isArray(req.query.status) ? req.query.status[0] : req.query.status;
      const status = statusParam ? statusSchema.parse(statusParam) : undefined;

      const shifts = await listShiftLogs(status);
      res.json(shifts);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.flatten() });
      }
      next(error);
    }
  });

  return router;
};
