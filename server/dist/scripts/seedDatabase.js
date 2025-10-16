"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = __importDefault(require("node:path"));
const promises_1 = require("node:fs/promises");
const zod_1 = require("zod");
const database_1 = require("../lib/database");
const seedDataSchema = zod_1.z.object({
    staff: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        name: zod_1.z.string(),
        email: zod_1.z.string().email(),
        phone: zod_1.z.string().optional(),
        role: zod_1.z.enum(['admin', 'manager', 'counter', 'kitchen']).default('counter'),
        hourlyRate: zod_1.z.number().optional(),
        isActive: zod_1.z.boolean().optional(),
        hireDate: zod_1.z.coerce.date().optional(),
        pin: zod_1.z.string(),
        passwordHash: zod_1.z.string().optional(),
        createdAt: zod_1.z.coerce.date().optional(),
        updatedAt: zod_1.z.coerce.date().optional(),
    }))
        .optional(),
    inventoryItems: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        name: zod_1.z.string(),
        category: zod_1.z.string(),
        currentStock: zod_1.z.number(),
        unit: zod_1.z.string(),
        reorderLevel: zod_1.z.number(),
        lastRestocked: zod_1.z.coerce.date().optional(),
        supplier: zod_1.z.string().optional(),
        costPerUnit: zod_1.z.number(),
        createdAt: zod_1.z.coerce.date().optional(),
        updatedAt: zod_1.z.coerce.date().optional(),
    }))
        .optional(),
    menuItems: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        name: zod_1.z.string(),
        category: zod_1.z.string(),
        price: zod_1.z.number(),
        description: zod_1.z.string().optional(),
        available: zod_1.z.boolean().optional(),
        imageUrl: zod_1.z.string().optional(),
        prepTime: zod_1.z.number().optional(),
        cost: zod_1.z.number().optional(),
        inventoryItemIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
        inventoryItemNames: zod_1.z.array(zod_1.z.string()).optional(),
        createdAt: zod_1.z.coerce.date().optional(),
        updatedAt: zod_1.z.coerce.date().optional(),
    }))
        .optional(),
    orders: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        orderNumber: zod_1.z.number(),
        orderType: zod_1.z.enum(['pickup', 'delivery']),
        customerName: zod_1.z.string(),
        customerPhone: zod_1.z.string(),
        status: zod_1.z.enum(['pending', 'preparing', 'ready', 'completed', 'cancelled']).optional(),
        createdAt: zod_1.z.coerce.date().optional(),
        updatedAt: zod_1.z.coerce.date().optional(),
        estimatedReadyAt: zod_1.z.coerce.date().optional(),
        subtotal: zod_1.z.number(),
        tax: zod_1.z.number(),
        total: zod_1.z.number(),
        notes: zod_1.z.string().optional(),
        takenById: zod_1.z.string().uuid(),
        takenByName: zod_1.z.string(),
        isPaid: zod_1.z.boolean().optional(),
        completedAt: zod_1.z.coerce.date().optional(),
        deliveryAddress: zod_1.z.string().optional(),
        items: zod_1.z
            .array(zod_1.z.object({
            id: zod_1.z.string().uuid().optional(),
            menuItemId: zod_1.z.string().uuid().optional(),
            menuItemName: zod_1.z.string(),
            quantity: zod_1.z.number().int().positive(),
            price: zod_1.z.number(),
            notes: zod_1.z.string().optional(),
        }))
            .optional(),
        payments: zod_1.z
            .array(zod_1.z.object({
            id: zod_1.z.string().uuid().optional(),
            amount: zod_1.z.number(),
            method: zod_1.z.string(),
            tip: zod_1.z.number().optional(),
            timestamp: zod_1.z.coerce.date().optional(),
            processedById: zod_1.z.string().uuid().optional(),
            processedByName: zod_1.z.string().optional(),
        }))
            .optional(),
    }))
        .optional(),
    scheduledShifts: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        staffId: zod_1.z.string().uuid(),
        date: zod_1.z.coerce.date(),
        shiftType: zod_1.z.enum(['morning', 'afternoon', 'evening', 'full-day']),
        startTime: zod_1.z.string(),
        endTime: zod_1.z.string(),
        notes: zod_1.z.string().optional(),
        createdAt: zod_1.z.coerce.date().optional(),
    }))
        .optional(),
    shiftLogs: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        staffId: zod_1.z.string().uuid(),
        clockIn: zod_1.z.coerce.date(),
        clockOut: zod_1.z.coerce.date().optional(),
        status: zod_1.z.enum(['clocked-in', 'on-break', 'clocked-out']),
        ordersServed: zod_1.z.number().optional(),
        totalSales: zod_1.z.number().optional(),
        createdAt: zod_1.z.coerce.date().optional(),
    }))
        .optional(),
    timeOffRequests: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        staffId: zod_1.z.string().uuid(),
        startDate: zod_1.z.coerce.date(),
        endDate: zod_1.z.coerce.date(),
        reason: zod_1.z.string(),
        status: zod_1.z.enum(['pending', 'approved', 'denied']).optional(),
        requestedAt: zod_1.z.coerce.date().optional(),
    }))
        .optional(),
    activityLogs: zod_1.z
        .array(zod_1.z.object({
        id: zod_1.z.string().uuid().optional(),
        timestamp: zod_1.z.coerce.date().optional(),
        staffId: zod_1.z.string().uuid().optional(),
        staffName: zod_1.z.string(),
        action: zod_1.z.string(),
        details: zod_1.z.string(),
        type: zod_1.z.enum(['order', 'staff', 'inventory', 'table', 'payment', 'system']),
        orderId: zod_1.z.string().uuid().optional(),
    }))
        .optional(),
});
const truncateTables = async (client) => {
    await client.query(`
    TRUNCATE TABLE
      activity_logs,
      payments,
      order_items,
      orders,
      menu_inventory,
      menu_items,
      inventory_items,
      shift_logs,
      scheduled_shifts,
      time_off_requests,
      staff
    RESTART IDENTITY
    CASCADE
  `);
};
const insertStaff = async (client, staff) => {
    for (const member of staff) {
        const columns = ['name', 'email', 'pin'];
        const values = [member.name, member.email, member.pin];
        if (member.id) {
            columns.push('id');
            values.push(member.id);
        }
        if (member.phone) {
            columns.push('phone');
            values.push(member.phone);
        }
        columns.push('role');
        values.push(member.role);
        if (member.hourlyRate !== undefined) {
            columns.push('hourly_rate');
            values.push(member.hourlyRate);
        }
        columns.push('is_active');
        values.push(member.isActive ?? true);
        if (member.hireDate) {
            columns.push('hire_date');
            values.push(member.hireDate);
        }
        if (member.passwordHash) {
            columns.push('password_hash');
            values.push(member.passwordHash);
        }
        if (member.createdAt) {
            columns.push('created_at');
            values.push(member.createdAt);
        }
        if (member.updatedAt) {
            columns.push('updated_at');
            values.push(member.updatedAt);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        await client.query(`INSERT INTO staff (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        phone = EXCLUDED.phone,
        role = EXCLUDED.role,
        hourly_rate = EXCLUDED.hourly_rate,
        is_active = EXCLUDED.is_active,
        hire_date = EXCLUDED.hire_date,
        password_hash = COALESCE(EXCLUDED.password_hash, staff.password_hash),
        updated_at = NOW()`, values);
    }
};
const insertInventory = async (client, inventory) => {
    for (const item of inventory) {
        const columns = [
            'name',
            'category',
            'current_stock',
            'unit',
            'reorder_level',
            'cost_per_unit',
        ];
        const values = [
            item.name,
            item.category,
            item.currentStock,
            item.unit,
            item.reorderLevel,
            item.costPerUnit,
        ];
        if (item.id) {
            columns.push('id');
            values.push(item.id);
        }
        if (item.lastRestocked) {
            columns.push('last_restocked');
            values.push(item.lastRestocked);
        }
        if (item.supplier) {
            columns.push('supplier');
            values.push(item.supplier);
        }
        if (item.createdAt) {
            columns.push('created_at');
            values.push(item.createdAt);
        }
        if (item.updatedAt) {
            columns.push('updated_at');
            values.push(item.updatedAt);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        await client.query(`INSERT INTO inventory_items (${columns.join(', ')}) VALUES (${placeholders.join(', ')})`, values);
    }
};
const insertMenuItems = async (client, menuItems) => {
    for (const menu of menuItems) {
        const columns = ['name', 'category', 'price'];
        const values = [menu.name, menu.category, menu.price];
        if (menu.id) {
            columns.push('id');
            values.push(menu.id);
        }
        if (menu.description) {
            columns.push('description');
            values.push(menu.description);
        }
        columns.push('available');
        values.push(menu.available ?? true);
        if (menu.imageUrl) {
            columns.push('image_url');
            values.push(menu.imageUrl);
        }
        if (menu.prepTime !== undefined) {
            columns.push('prep_time');
            values.push(menu.prepTime);
        }
        if (menu.cost !== undefined) {
            columns.push('cost');
            values.push(menu.cost);
        }
        if (menu.createdAt) {
            columns.push('created_at');
            values.push(menu.createdAt);
        }
        if (menu.updatedAt) {
            columns.push('updated_at');
            values.push(menu.updatedAt);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        const insertResult = await client.query(`INSERT INTO menu_items (${columns.join(', ')}) VALUES (${placeholders.join(', ')})
       RETURNING id`, values);
        const menuItemId = insertResult.rows[0]?.id;
        await client.query(`DELETE FROM menu_inventory WHERE menu_item_id = $1`, [menuItemId]);
        const inventoryLinkIds = new Set();
        if (menu.inventoryItemIds?.length) {
            for (const inventoryId of menu.inventoryItemIds) {
                inventoryLinkIds.add(inventoryId);
            }
        }
        if (menu.inventoryItemNames?.length) {
            const { rows } = await client.query(`SELECT id FROM inventory_items WHERE name = ANY($1::text[])`, [menu.inventoryItemNames]);
            for (const row of rows) {
                inventoryLinkIds.add(row.id);
            }
        }
        const inventoryIds = Array.from(inventoryLinkIds);
        if (inventoryIds.length) {
            const linkValues = inventoryIds.flatMap((inventoryId) => [menuItemId, inventoryId]);
            const linkPlaceholders = inventoryIds
                .map((_inventoryId, index) => `($${index * 2 + 1}, $${index * 2 + 2})`)
                .join(', ');
            await client.query(`INSERT INTO menu_inventory (menu_item_id, inventory_item_id) VALUES ${linkPlaceholders}`, linkValues);
        }
    }
};
const insertOrders = async (client, orders) => {
    for (const order of orders) {
        const columns = [
            'order_number',
            'order_type',
            'customer_name',
            'customer_phone',
            'subtotal',
            'tax',
            'total',
            'taken_by_id',
            'taken_by_name',
        ];
        const values = [
            order.orderNumber,
            order.orderType,
            order.customerName,
            order.customerPhone,
            order.subtotal,
            order.tax,
            order.total,
            order.takenById,
            order.takenByName,
        ];
        if (order.id) {
            columns.push('id');
            values.push(order.id);
        }
        columns.push('status');
        values.push(order.status ?? 'pending');
        if (order.createdAt) {
            columns.push('created_at');
            values.push(order.createdAt);
        }
        if (order.updatedAt) {
            columns.push('updated_at');
            values.push(order.updatedAt);
        }
        if (order.estimatedReadyAt) {
            columns.push('estimated_ready_at');
            values.push(order.estimatedReadyAt);
        }
        if (order.notes) {
            columns.push('notes');
            values.push(order.notes);
        }
        columns.push('is_paid');
        values.push(order.isPaid ?? false);
        if (order.completedAt) {
            columns.push('completed_at');
            values.push(order.completedAt);
        }
        if (order.deliveryAddress) {
            columns.push('delivery_address');
            values.push(order.deliveryAddress);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        const result = await client.query(`INSERT INTO orders (${columns.join(', ')}) VALUES (${placeholders.join(', ')})
       ON CONFLICT (order_number) DO UPDATE SET
         status = EXCLUDED.status,
         customer_name = EXCLUDED.customer_name,
         customer_phone = EXCLUDED.customer_phone,
         subtotal = EXCLUDED.subtotal,
         tax = EXCLUDED.tax,
         total = EXCLUDED.total,
         notes = EXCLUDED.notes,
         is_paid = EXCLUDED.is_paid,
         completed_at = EXCLUDED.completed_at,
         delivery_address = EXCLUDED.delivery_address,
         updated_at = NOW()
       RETURNING id`, values);
        const orderId = result.rows[0]?.id;
        await client.query(`DELETE FROM order_items WHERE order_id = $1`, [orderId]);
        await client.query(`DELETE FROM payments WHERE order_id = $1`, [orderId]);
        if (order.items?.length) {
            for (const item of order.items) {
                const itemColumns = ['order_id', 'menu_item_name', 'quantity', 'price'];
                const itemValues = [orderId, item.menuItemName, item.quantity, item.price];
                if (item.id) {
                    itemColumns.push('id');
                    itemValues.push(item.id);
                }
                if (item.menuItemId) {
                    itemColumns.push('menu_item_id');
                    itemValues.push(item.menuItemId);
                }
                if (item.notes) {
                    itemColumns.push('notes');
                    itemValues.push(item.notes);
                }
                const itemPlaceholders = itemColumns.map((_col, index) => `$${index + 1}`);
                await client.query(`INSERT INTO order_items (${itemColumns.join(', ')}) VALUES (${itemPlaceholders.join(', ')})`, itemValues);
            }
        }
        if (order.payments?.length) {
            for (const payment of order.payments) {
                const paymentColumns = ['order_id', 'amount', 'method'];
                const paymentValues = [orderId, payment.amount, payment.method];
                if (payment.id) {
                    paymentColumns.push('id');
                    paymentValues.push(payment.id);
                }
                if (payment.tip !== undefined) {
                    paymentColumns.push('tip');
                    paymentValues.push(payment.tip);
                }
                if (payment.timestamp) {
                    paymentColumns.push('timestamp');
                    paymentValues.push(payment.timestamp);
                }
                if (payment.processedById) {
                    paymentColumns.push('processed_by_id');
                    paymentValues.push(payment.processedById);
                }
                if (payment.processedByName) {
                    paymentColumns.push('processed_by_name');
                    paymentValues.push(payment.processedByName);
                }
                const paymentPlaceholders = paymentColumns.map((_col, index) => `$${index + 1}`);
                await client.query(`INSERT INTO payments (${paymentColumns.join(', ')}) VALUES (${paymentPlaceholders.join(', ')})`, paymentValues);
            }
        }
    }
};
const insertScheduledShifts = async (client, scheduledShifts) => {
    for (const shift of scheduledShifts) {
        const columns = ['staff_id', 'date', 'shift_type', 'start_time', 'end_time'];
        const values = [shift.staffId, shift.date, shift.shiftType, shift.startTime, shift.endTime];
        if (shift.id) {
            columns.push('id');
            values.push(shift.id);
        }
        if (shift.notes) {
            columns.push('notes');
            values.push(shift.notes);
        }
        if (shift.createdAt) {
            columns.push('created_at');
            values.push(shift.createdAt);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        await client.query(`INSERT INTO scheduled_shifts (${columns.join(', ')}) VALUES (${placeholders.join(', ')})
       ON CONFLICT (id) DO UPDATE SET
         notes = EXCLUDED.notes,
         start_time = EXCLUDED.start_time,
         end_time = EXCLUDED.end_time,
         shift_type = EXCLUDED.shift_type`, values);
    }
};
const insertShiftLogs = async (client, shiftLogs) => {
    for (const shift of shiftLogs) {
        const columns = ['staff_id', 'clock_in', 'status'];
        const values = [shift.staffId, shift.clockIn, shift.status];
        if (shift.id) {
            columns.push('id');
            values.push(shift.id);
        }
        if (shift.clockOut) {
            columns.push('clock_out');
            values.push(shift.clockOut);
        }
        if (shift.ordersServed !== undefined) {
            columns.push('orders_served');
            values.push(shift.ordersServed);
        }
        if (shift.totalSales !== undefined) {
            columns.push('total_sales');
            values.push(shift.totalSales);
        }
        if (shift.createdAt) {
            columns.push('created_at');
            values.push(shift.createdAt);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        await client.query(`INSERT INTO shift_logs (${columns.join(', ')}) VALUES (${placeholders.join(', ')})
       ON CONFLICT (id) DO UPDATE SET
         clock_out = EXCLUDED.clock_out,
         status = EXCLUDED.status,
         orders_served = EXCLUDED.orders_served,
         total_sales = EXCLUDED.total_sales`, values);
    }
};
const insertTimeOffRequests = async (client, requests) => {
    for (const request of requests) {
        const columns = ['staff_id', 'start_date', 'end_date', 'reason'];
        const values = [request.staffId, request.startDate, request.endDate, request.reason];
        if (request.id) {
            columns.push('id');
            values.push(request.id);
        }
        columns.push('status');
        values.push(request.status ?? 'pending');
        if (request.requestedAt) {
            columns.push('requested_at');
            values.push(request.requestedAt);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        await client.query(`INSERT INTO time_off_requests (${columns.join(', ')}) VALUES (${placeholders.join(', ')})
       ON CONFLICT (id) DO UPDATE SET
         status = EXCLUDED.status,
         reason = EXCLUDED.reason,
         start_date = EXCLUDED.start_date,
         end_date = EXCLUDED.end_date`, values);
    }
};
const insertActivityLogs = async (client, logs) => {
    for (const log of logs) {
        const columns = ['staff_name', 'action', 'details', 'type'];
        const values = [log.staffName, log.action, log.details, log.type];
        if (log.id) {
            columns.push('id');
            values.push(log.id);
        }
        if (log.timestamp) {
            columns.push('timestamp');
            values.push(log.timestamp);
        }
        if (log.staffId) {
            columns.push('staff_id');
            values.push(log.staffId);
        }
        if (log.orderId) {
            columns.push('order_id');
            values.push(log.orderId);
        }
        const placeholders = columns.map((_col, index) => `$${index + 1}`);
        await client.query(`INSERT INTO activity_logs (${columns.join(', ')}) VALUES (${placeholders.join(', ')})`, values);
    }
};
const seedDatabase = async (data, options) => {
    await (0, database_1.initDatabase)();
    const client = await (0, database_1.getPool)().connect();
    try {
        await client.query('BEGIN');
        if (options.reset) {
            await truncateTables(client);
        }
        if (data.staff?.length) {
            await insertStaff(client, data.staff);
        }
        if (data.inventoryItems?.length) {
            await insertInventory(client, data.inventoryItems);
        }
        if (data.menuItems?.length) {
            await insertMenuItems(client, data.menuItems);
        }
        if (data.orders?.length) {
            await insertOrders(client, data.orders);
        }
        if (data.scheduledShifts?.length) {
            await insertScheduledShifts(client, data.scheduledShifts);
        }
        if (data.shiftLogs?.length) {
            await insertShiftLogs(client, data.shiftLogs);
        }
        if (data.timeOffRequests?.length) {
            await insertTimeOffRequests(client, data.timeOffRequests);
        }
        if (data.activityLogs?.length) {
            await insertActivityLogs(client, data.activityLogs);
        }
        await client.query('COMMIT');
    }
    catch (error) {
        await client.query('ROLLBACK');
        throw error;
    }
    finally {
        client.release();
    }
};
const parseArgs = () => {
    const args = process.argv.slice(2);
    const options = {
        filePath: node_path_1.default.resolve(__dirname, '../../seed-data.json'),
        reset: false,
    };
    for (let index = 0; index < args.length; index += 1) {
        const arg = args[index];
        if (arg === '--file' || arg === '-f') {
            const next = args[index + 1];
            if (!next) {
                throw new Error('Expected a file path after --file');
            }
            options.filePath = node_path_1.default.resolve(process.cwd(), next);
            index += 1;
        }
        else if (arg === '--reset') {
            options.reset = true;
        }
    }
    return options;
};
const run = async () => {
    const { filePath, reset } = parseArgs();
    const fileContent = await (0, promises_1.readFile)(filePath, 'utf-8');
    const rawData = JSON.parse(fileContent);
    const data = seedDataSchema.parse(rawData);
    await seedDatabase(data, { reset });
    // eslint-disable-next-line no-console
    console.log(`Seed data from ${filePath} applied${reset ? ' with reset' : ''}.`);
};
run().catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Failed to seed database:', error);
    process.exitCode = 1;
});
//# sourceMappingURL=seedDatabase.js.map