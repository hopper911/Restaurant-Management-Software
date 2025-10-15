import { Router } from 'express';
import { createInventoryRouter } from './inventory';
import { createStaffRouter } from './staff';
import { createOrdersRouter } from './orders';
import { createScheduleRouter } from './schedule';
import { createActivityRouter } from './activity';
import { createMenuRouter } from './menu';
import { createShiftRouter } from './shifts';

export const createRouter = () => {
  const router = Router();

  router.use('/inventory', createInventoryRouter());
  router.use('/staff', createStaffRouter());
  router.use('/orders', createOrdersRouter());
  router.use('/schedule', createScheduleRouter());
  router.use('/activity', createActivityRouter());
  router.use('/menu', createMenuRouter());
  router.use('/shifts', createShiftRouter());

  return router;
};
