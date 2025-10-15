"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrdersRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const orderRepository_1 = require("../repositories/orderRepository");
const orderItemSchema = zod_1.z.object({
    menuItemId: zod_1.z.string().uuid().optional(),
    menuItemName: zod_1.z.string().min(1),
    quantity: zod_1.z.number().int().positive(),
    price: zod_1.z.number().nonnegative(),
    notes: zod_1.z.string().optional(),
});
const createOrderSchema = zod_1.z.object({
    orderType: zod_1.z.enum(['pickup', 'delivery']),
    customerName: zod_1.z.string().min(1),
    customerPhone: zod_1.z.string().min(1),
    notes: zod_1.z.string().optional(),
    estimatedReadyAt: zod_1.z.string().datetime().optional(),
    subtotal: zod_1.z.number().nonnegative(),
    tax: zod_1.z.number().nonnegative(),
    total: zod_1.z.number().nonnegative(),
    takenById: zod_1.z.string().uuid(),
    takenByName: zod_1.z.string().min(1),
    isPaid: zod_1.z.boolean().optional(),
    completedAt: zod_1.z.string().datetime().optional(),
    deliveryAddress: zod_1.z.string().optional(),
    status: zod_1.z.enum(['pending', 'preparing', 'ready', 'completed', 'cancelled']).optional(),
    items: zod_1.z.array(orderItemSchema).min(1),
});
const updateOrderSchema = createOrderSchema
    .partial()
    .extend({
    items: zod_1.z.array(orderItemSchema).min(1).optional(),
})
    .refine((value) => Object.keys(value).length > 0, {
    message: 'No fields provided for update',
});
const createOrdersRouter = () => {
    const router = (0, express_1.Router)();
    router.get('/', async (_req, res, next) => {
        try {
            const orders = await (0, orderRepository_1.listOrders)();
            res.json(orders);
        }
        catch (error) {
            next(error);
        }
    });
    router.get('/:id', async (req, res, next) => {
        try {
            const order = await (0, orderRepository_1.getOrderById)(req.params.id);
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }
            res.json(order);
        }
        catch (error) {
            next(error);
        }
    });
    router.post('/', async (req, res, next) => {
        try {
            const parseResult = createOrderSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const order = await (0, orderRepository_1.createOrder)(parseResult.data);
            res.status(201).json(order);
        }
        catch (error) {
            next(error);
        }
    });
    router.put('/:id', async (req, res, next) => {
        try {
            const parseResult = updateOrderSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const order = await (0, orderRepository_1.updateOrder)(req.params.id, parseResult.data);
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }
            res.json(order);
        }
        catch (error) {
            next(error);
        }
    });
    router.delete('/:id', async (req, res, next) => {
        try {
            const deleted = await (0, orderRepository_1.deleteOrder)(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Order not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            next(error);
        }
    });
    return router;
};
exports.createOrdersRouter = createOrdersRouter;
//# sourceMappingURL=orders.js.map