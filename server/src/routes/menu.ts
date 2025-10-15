import { Router } from 'express';
import { z } from 'zod';
import {
  createMenuItem,
  deleteMenuItem,
  getMenuItemById,
  listMenuItems,
  updateMenuItem,
} from '../repositories/menuRepository';

const categories = ['appetizers', 'mains', 'sides', 'desserts', 'beverages'] as const;

const baseMenuSchema = z.object({
  name: z.string().min(1),
  category: z.enum(categories),
  price: z.number().nonnegative(),
  description: z.string().optional(),
  available: z.boolean().optional(),
  imageUrl: z.string().url().optional(),
  prepTime: z.number().int().nonnegative().optional(),
  cost: z.number().nonnegative().optional(),
  menuItemInventory: z.array(z.string().uuid()).optional(),
});

const createMenuSchema = baseMenuSchema;
const updateMenuSchema = baseMenuSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: 'No fields provided for update',
});

export const createMenuRouter = () => {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const items = await listMenuItems();
      res.json(items);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const item = await getMenuItemById(req.params.id);
      if (!item) {
        return res.status(404).json({ error: 'Menu item not found' });
      }
      res.json(item);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const parseResult = createMenuSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const item = await createMenuItem(parseResult.data);
      res.status(201).json(item);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const parseResult = updateMenuSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const item = await updateMenuItem(req.params.id, parseResult.data);
      if (!item) {
        return res.status(404).json({ error: 'Menu item not found' });
      }
      res.json(item);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const deleted = await deleteMenuItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Menu item not found' });
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
};
