"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRouter = void 0;
const express_1 = require("express");
const inventory_1 = require("./inventory");
const staff_1 = require("./staff");
const orders_1 = require("./orders");
const schedule_1 = require("./schedule");
const activity_1 = require("./activity");
const menu_1 = require("./menu");
const shifts_1 = require("./shifts");
const createRouter = () => {
    const router = (0, express_1.Router)();
    router.use('/inventory', (0, inventory_1.createInventoryRouter)());
    router.use('/staff', (0, staff_1.createStaffRouter)());
    router.use('/orders', (0, orders_1.createOrdersRouter)());
    router.use('/schedule', (0, schedule_1.createScheduleRouter)());
    router.use('/activity', (0, activity_1.createActivityRouter)());
    router.use('/menu', (0, menu_1.createMenuRouter)());
    router.use('/shifts', (0, shifts_1.createShiftRouter)());
    return router;
};
exports.createRouter = createRouter;
//# sourceMappingURL=index.js.map