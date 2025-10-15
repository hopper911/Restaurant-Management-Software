"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createInventoryRouter = void 0;
const express_1 = require("express");
const zod_1 = require("zod");
const inventoryRepository_1 = require("../repositories/inventoryRepository");
const upsertSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    category: zod_1.z.string().min(1),
    currentStock: zod_1.z.number().nonnegative(),
    unit: zod_1.z.string().min(1),
    reorderLevel: zod_1.z.number().nonnegative(),
    lastRestocked: zod_1.z.string().datetime(),
    supplier: zod_1.z.string().optional(),
    costPerUnit: zod_1.z.number().nonnegative(),
    menuItemIds: zod_1.z.array(zod_1.z.string()).optional(),
});
const createInventoryRouter = () => {
    const router = (0, express_1.Router)();
    router.get('/', async (_req, res, next) => {
        try {
            const items = await (0, inventoryRepository_1.listInventoryItems)();
            res.json(items);
        }
        catch (error) {
            next(error);
        }
    });
    router.post('/', async (req, res, next) => {
        try {
            const parseResult = upsertSchema.safeParse(req.body);
            if (!parseResult.success) {
                return res.status(400).json({ error: parseResult.error.flatten() });
            }
            const item = await (0, inventoryRepository_1.createInventoryItem)(parseResult.data);
            res.status(201).json(item);
        }
        catch (error) {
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
            const item = await (0, inventoryRepository_1.updateInventoryItem)(id, parseResult.data);
            if (!item) {
                return res.status(404).json({ error: 'Inventory item not found' });
            }
            res.json(item);
        }
        catch (error) {
            next(error);
        }
    });
    router.delete('/:id', async (req, res, next) => {
        try {
            const { id } = req.params;
            const deleted = await (0, inventoryRepository_1.deleteInventoryItem)(id);
            if (!deleted) {
                return res.status(404).json({ error: 'Inventory item not found' });
            }
            res.status(204).send();
        }
        catch (error) {
            next(error);
        }
    });
    return router;
};
exports.createInventoryRouter = createInventoryRouter;
//# sourceMappingURL=inventory.js.map