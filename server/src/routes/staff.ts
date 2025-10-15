import { Router } from 'express';
import { z } from 'zod';
import {
  createStaff,
  deactivateStaff,
  getStaffById,
  listStaff,
  updateStaff,
} from '../repositories/staffRepository';

const createStaffSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1).optional(),
  role: z.enum(['admin', 'manager', 'counter', 'kitchen']),
  hourlyRate: z.number().nonnegative().optional(),
  hireDate: z.string().datetime().optional(),
  pin: z.string().min(4),
  isActive: z.boolean().optional(),
});

const updateStaffSchema = createStaffSchema.partial();

export const createStaffRouter = () => {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const staff = await listStaff();
      res.json(staff);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const staffMember = await getStaffById(req.params.id);
      if (!staffMember) {
        return res.status(404).json({ error: 'Staff member not found' });
      }
      res.json(staffMember);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const parseResult = createStaffSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const staffMember = await createStaff(parseResult.data);
      res.status(201).json(staffMember);
    } catch (error) {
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

      const staffMember = await updateStaff(req.params.id, data);
      if (!staffMember) {
        return res.status(404).json({ error: 'Staff member not found' });
      }
      res.json(staffMember);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const staffMember = await deactivateStaff(req.params.id);
      if (!staffMember) {
        return res.status(404).json({ error: 'Staff member not found' });
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
};
