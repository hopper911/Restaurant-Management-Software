import { Router } from 'express';
import { z } from 'zod';
import {
  createScheduledShift,
  createTimeOffRequest,
  deleteScheduledShift,
  deleteTimeOffRequest,
  listScheduledShifts,
  listTimeOffRequests,
  updateScheduledShift,
  updateTimeOffRequest,
} from '../repositories/scheduleRepository';

const shiftSchema = z.object({
  staffId: z.string().uuid(),
  date: z.string().min(1),
  shiftType: z.enum(['morning', 'afternoon', 'evening', 'full-day']),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  notes: z.string().optional(),
});

const shiftUpdateSchema = shiftSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: 'No fields provided for update',
});

const timeOffSchema = z.object({
  staffId: z.string().uuid(),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  reason: z.string().min(1),
  status: z.enum(['pending', 'approved', 'denied']).optional(),
});

const timeOffUpdateSchema = timeOffSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: 'No fields provided for update',
});

export const createScheduleRouter = () => {
  const router = Router();

  router.get('/shifts', async (_req, res, next) => {
    try {
      const shifts = await listScheduledShifts();
      res.json(shifts);
    } catch (error) {
      next(error);
    }
  });

  router.post('/shifts', async (req, res, next) => {
    try {
      const parseResult = shiftSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const shift = await createScheduledShift(parseResult.data);
      res.status(201).json(shift);
    } catch (error) {
      next(error);
    }
  });

  router.put('/shifts/:id', async (req, res, next) => {
    try {
      const parseResult = shiftUpdateSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const shift = await updateScheduledShift(req.params.id, parseResult.data);
      if (!shift) {
        return res.status(404).json({ error: 'Scheduled shift not found' });
      }

      res.json(shift);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/shifts/:id', async (req, res, next) => {
    try {
      const deleted = await deleteScheduledShift(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Scheduled shift not found' });
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  router.get('/time-off', async (_req, res, next) => {
    try {
      const requests = await listTimeOffRequests();
      res.json(requests);
    } catch (error) {
      next(error);
    }
  });

  router.post('/time-off', async (req, res, next) => {
    try {
      const parseResult = timeOffSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const request = await createTimeOffRequest(parseResult.data);
      res.status(201).json(request);
    } catch (error) {
      next(error);
    }
  });

  router.put('/time-off/:id', async (req, res, next) => {
    try {
      const parseResult = timeOffUpdateSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const request = await updateTimeOffRequest(req.params.id, parseResult.data);
      if (!request) {
        return res.status(404).json({ error: 'Time-off request not found' });
      }
      res.json(request);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/time-off/:id', async (req, res, next) => {
    try {
      const deleted = await deleteTimeOffRequest(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Time-off request not found' });
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
};
