import { Router } from 'express';
import { z } from 'zod';
import {
  createOrder,
  deleteOrder,
  getOrderById,
  listOrders,
  updateOrder,
} from '../repositories/orderRepository';

const orderItemSchema = z.object({
  menuItemId: z.string().uuid().optional(),
  menuItemName: z.string().min(1),
  quantity: z.number().int().positive(),
  price: z.number().nonnegative(),
  notes: z.string().optional(),
});

const createOrderSchema = z.object({
  orderType: z.enum(['pickup', 'delivery']),
  customerName: z.string().min(1),
  customerPhone: z.string().min(1),
  notes: z.string().optional(),
  estimatedReadyAt: z.string().datetime().optional(),
  subtotal: z.number().nonnegative(),
  tax: z.number().nonnegative(),
  total: z.number().nonnegative(),
  takenById: z.string().uuid(),
  takenByName: z.string().min(1),
  isPaid: z.boolean().optional(),
  completedAt: z.string().datetime().optional(),
  deliveryAddress: z.string().optional(),
  status: z.enum(['pending', 'preparing', 'ready', 'completed', 'cancelled']).optional(),
  items: z.array(orderItemSchema).min(1),
});

const updateOrderSchema = createOrderSchema
  .partial()
  .extend({
    items: z.array(orderItemSchema).min(1).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'No fields provided for update',
  });

export const createOrdersRouter = () => {
  const router = Router();

  router.get('/', async (_req, res, next) => {
    try {
      const orders = await listOrders();
      res.json(orders);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const order = await getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.json(order);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const parseResult = createOrderSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const order = await createOrder(parseResult.data);
      res.status(201).json(order);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      const parseResult = updateOrderSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
      }

      const order = await updateOrder(req.params.id, parseResult.data);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.json(order);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const deleted = await deleteOrder(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
};
