import { Router } from 'express';
import { z } from 'zod';
import {
  createInventoryItem,
  deleteInventoryItem,
  listInventoryItems,
  updateInventoryItem,
} from '../repositories/inventoryRepository';

const upsertSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  currentStock: z.number().nonnegative(),
  unit: z.string().min(1),
  reorderLevel: z.number().nonnegative(),
  lastRestocked: z.string().datetime(),
  supplier: z.string().optional(),
  costPerUnit: z.number().nonnegative(),
  menuItemIds: z.array(z.string()).optional(),
});

export const createInventoryRouter = () => {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const items = await listInventoryItems();
      res.json(items);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const parseResult = upsertSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const item = await createInventoryItem(parseResult.data);
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const { id } = req.params;
      const parseResult = upsertSchema.partial().safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const item = await updateInventoryItem(id, parseResult.data);
      if (!item) {
        return res.status(404).json({ error: 'Inventory item not found' });
      }

      res.json(item);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const { id } = req.params;
      const deleted = await deleteInventoryItem(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Inventory item not found' });
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
};
