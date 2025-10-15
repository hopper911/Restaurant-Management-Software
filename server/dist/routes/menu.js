"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMenuRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const menuRepository_1 = require("../repositories/menuRepository");
const categories = ['appetizers', 'mains', 'sides', 'desserts', 'beverages'];
const baseMenuSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    category: zod_1.z.enum(categories),
    price: zod_1.z.number().nonnegative(),
    description: zod_1.z.string().optional(),
    available: zod_1.z.boolean().optional(),
    imageUrl: zod_1.z.string().url().optional(),
    prepTime: zod_1.z.number().int().nonnegative().optional(),
    cost: zod_1.z.number().nonnegative().optional(),
    menuItemInventory: zod_1.z.array(zod_1.z.string().uuid()).optional(),
});
const createMenuSchema = baseMenuSchema;
const updateMenuSchema = baseMenuSchema.partial().refine((value) => Object.keys(value).length > 0, {
    message: 'No fields provided for update',
});
const createMenuRouter = () => {
    const router = (0, express_1.Router)();
    router.get('/', async (_req, res, next) => {
        try {
            const items = await (0, menuRepository_1.listMenuItems)();
            res.json(items);
        }
        catch (error) {
            next(error);
        }
    });
    router.get('/:id', async (req, res, next) => {
        try {
            const item = await (0, menuRepository_1.getMenuItemById)(req.params.id);
            if (!item) {
                return res.status(404).json({ error: 'Menu item not found' });
            }
            res.json(item);
        }
        catch (error) {
            next(error);
        }
    });
    router.post('/', async (req, res, next) => {
        try {
            const parseResult = createMenuSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const item = await (0, menuRepository_1.createMenuItem)(parseResult.data);
            res.status(201).json(item);
        }
        catch (error) {
            next(error);
        }
    });
    router.put('/:id', async (req, res, next) => {
        try {
            const parseResult = updateMenuSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const item = await (0, menuRepository_1.updateMenuItem)(req.params.id, parseResult.data);
            if (!item) {
                return res.status(404).json({ error: 'Menu item not found' });
            }
            res.json(item);
        }
        catch (error) {
            next(error);
        }
    });
    router.delete('/:id', async (req, res, next) => {
        try {
            const deleted = await (0, menuRepository_1.deleteMenuItem)(req.params.id);
            if (!deleted) {
                return res.status(404).json({ error: 'Menu item not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            next(error);
        }
    });
    return router;
};
exports.createMenuRouter = createMenuRouter;
//# sourceMappingURL=menu.js.map