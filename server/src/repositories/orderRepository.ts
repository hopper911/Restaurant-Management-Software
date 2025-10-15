import { PoolClient } from 'pg';
import { getPool, withTransaction } from '../lib/database';
import { Order, OrderItem, OrderStatus } from '../types';

type OrderRow = {
  id: string;
  order_number: number;
  order_type: string;
  customer_name: string;
  customer_phone: string;
  status: string;
  created_at: Date | string;
  updated_at: Date | string;
  estimated_ready_at: Date | string | null;
  subtotal: number;
  tax: number;
  total: number;
  notes: string | null;
  taken_by_id: string;
  taken_by_name: string;
  is_paid: boolean;
  completed_at: Date | string | null;
  delivery_address: string | null;
};

type OrderItemRow = {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  menu_item_name: string;
  quantity: number;
  price: number;
  notes: string | null;
};

const toIsoString = (value: Date | string | null): string | undefined => {
  if (value == null) {
    return undefined;
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return new Date(value).toISOString();
};

const mapRowToOrderItem = (row: OrderItemRow): OrderItem => ({
  id: row.id,
  orderId: row.order_id,
  menuItemId: row.menu_item_id ?? undefined,
  menuItemName: row.menu_item_name,
  quantity: row.quantity,
  price: Number(row.price),
  notes: row.notes ?? undefined,
});

const mapRowToOrder = (row: OrderRow, items: OrderItem[]): Order => ({
  id: row.id,
  orderNumber: row.order_number,
  orderType: row.order_type as Order['orderType'],
  customerName: row.customer_name,
  customerPhone: row.customer_phone,
  status: row.status as OrderStatus,
  createdAt: toIsoString(row.created_at)!,
  updatedAt: toIsoString(row.updated_at)!,
  estimatedReadyAt: toIsoString(row.estimated_ready_at),
  subtotal: Number(row.subtotal),
  tax: Number(row.tax),
  total: Number(row.total),
  notes: row.notes ?? undefined,
  takenById: row.taken_by_id,
  takenByName: row.taken_by_name,
  isPaid: row.is_paid,
  completedAt: toIsoString(row.completed_at),
  deliveryAddress: row.delivery_address ?? undefined,
  items,
});

export type OrderItemInput = {
  menuItemId?: string;
  menuItemName: string;
  quantity: number;
  price: number;
  notes?: string;
};

export type CreateOrderInput = {
  orderType: Order['orderType'];
  customerName: string;
  customerPhone: string;
  notes?: string;
  estimatedReadyAt?: string;
  subtotal: number;
  tax: number;
  total: number;
  takenById: string;
  takenByName: string;
  isPaid?: boolean;
  completedAt?: string;
  deliveryAddress?: string;
  status?: OrderStatus;
  items: OrderItemInput[];
};

export type UpdateOrderInput = Partial<Omit<CreateOrderInput, 'takenById' | 'takenByName'>> & {
  takenById?: string;
  takenByName?: string;
  items?: OrderItemInput[];
};

const insertOrderItems = async (client: PoolClient, orderId: string, items: OrderItemInput[]) => {
  if (items.length === 0) {
    return;
  }

  const values = items
    .map((_item, index) => {
      const base = index * 6;
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6})`;
    })
    .join(', ');

  const parameters = items.flatMap((item) => [
    orderId,
    item.menuItemId ?? null,
    item.menuItemName,
    item.quantity,
    item.price,
    item.notes ?? null,
  ]);

  await client.query(
    `INSERT INTO order_items (
      order_id,
      menu_item_id,
      menu_item_name,
      quantity,
      price,
      notes
    ) VALUES ${values}`,
    parameters
  );
};

const getNextOrderNumber = async (client: PoolClient): Promise<number> => {
  const { rows } = await client.query<{ next_number: number }>(
    `SELECT COALESCE(MAX(order_number), 99) + 1 AS next_number FROM orders`
  );
  return rows[0].next_number;
};

export const createOrder = async (input: CreateOrderInput): Promise<Order> => {
  return withTransaction(async (client) => {
    const orderNumber = await getNextOrderNumber(client);

    const { rows } = await client.query<OrderRow>(
      `INSERT INTO orders (
        order_number,
        order_type,
        customer_name,
        customer_phone,
        status,
        estimated_ready_at,
        subtotal,
        tax,
        total,
        notes,
        taken_by_id,
        taken_by_name,
        is_paid,
        completed_at,
        delivery_address
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *`,
      [
        orderNumber,
        input.orderType,
        input.customerName,
        input.customerPhone,
        input.status ?? 'pending',
        input.estimatedReadyAt ?? null,
        input.subtotal,
        input.tax,
        input.total,
        input.notes ?? null,
        input.takenById,
        input.takenByName,
        input.isPaid ?? false,
        input.completedAt ?? null,
        input.deliveryAddress ?? null,
      ]
    );

    const order = rows[0];

    await insertOrderItems(client, order.id, input.items);

    const itemsResult = await client.query<OrderItemRow>(
      `SELECT * FROM order_items WHERE order_id = $1 ORDER BY id`,
      [order.id]
    );

    return mapRowToOrder(order, itemsResult.rows.map(mapRowToOrderItem));
  });
};

export const listOrders = async (): Promise<Order[]> => {
  const pool = getPool();
  const orderResult = await pool.query<OrderRow>(`SELECT * FROM orders ORDER BY created_at DESC`);

  if (orderResult.rows.length === 0) {
    return [];
  }

  const orderIds = orderResult.rows.map((row) => row.id);
  const itemsResult = await pool.query<OrderItemRow>(
    `SELECT * FROM order_items WHERE order_id = ANY($1::uuid[]) ORDER BY id`,
    [orderIds]
  );

  const itemsMap = new Map<string, OrderItem[]>();
  for (const item of itemsResult.rows) {
    const list = itemsMap.get(item.order_id) ?? [];
    list.push(mapRowToOrderItem(item));
    itemsMap.set(item.order_id, list);
  }

  return orderResult.rows.map((row) => mapRowToOrder(row, itemsMap.get(row.id) ?? []));
};

export const getOrderById = async (id: string): Promise<Order | null> => {
  const pool = getPool();
  const { rows } = await pool.query<OrderRow>(`SELECT * FROM orders WHERE id = $1`, [id]);
  if (rows.length === 0) {
    return null;
  }

  const itemsResult = await pool.query<OrderItemRow>(
    `SELECT * FROM order_items WHERE order_id = $1 ORDER BY id`,
    [id]
  );

  return mapRowToOrder(rows[0], itemsResult.rows.map(mapRowToOrderItem));
};

export const updateOrder = async (id: string, updates: UpdateOrderInput): Promise<Order | null> => {
  return withTransaction(async (client) => {
    const existingResult = await client.query<OrderRow>(`SELECT * FROM orders WHERE id = $1`, [id]);
    if (existingResult.rows.length === 0) {
      return null;
    }

    const existing = existingResult.rows[0];

    const nextStatus = updates.status ?? (existing.status as OrderStatus);
    const nextCompletedAt =
      updates.completedAt !== undefined
        ? updates.completedAt
        : nextStatus === 'completed' && existing.completed_at == null
          ? new Date().toISOString()
          : existing.completed_at;

    const { rows } = await client.query<OrderRow>(
      `UPDATE orders
       SET order_type = $1,
           customer_name = $2,
           customer_phone = $3,
           status = $4,
           estimated_ready_at = $5,
           subtotal = $6,
           tax = $7,
           total = $8,
           notes = $9,
           taken_by_id = $10,
           taken_by_name = $11,
           is_paid = $12,
           completed_at = $13,
           delivery_address = $14,
           updated_at = NOW()
       WHERE id = $15
       RETURNING *`,
      [
        updates.orderType ?? existing.order_type,
        updates.customerName ?? existing.customer_name,
        updates.customerPhone ?? existing.customer_phone,
        nextStatus,
        updates.estimatedReadyAt ?? existing.estimated_ready_at,
        updates.subtotal ?? existing.subtotal,
        updates.tax ?? existing.tax,
        updates.total ?? existing.total,
        updates.notes ?? existing.notes,
        updates.takenById ?? existing.taken_by_id,
        updates.takenByName ?? existing.taken_by_name,
        updates.isPaid ?? existing.is_paid,
        nextCompletedAt ?? null,
        updates.deliveryAddress ?? existing.delivery_address,
        id,
      ]
    );

    if (updates.items) {
      await client.query(`DELETE FROM order_items WHERE order_id = $1`, [id]);
      await insertOrderItems(client, id, updates.items);
    }

    const itemsResult = await client.query<OrderItemRow>(
      `SELECT * FROM order_items WHERE order_id = $1 ORDER BY id`,
      [id]
    );

    return mapRowToOrder(rows[0], itemsResult.rows.map(mapRowToOrderItem));
  });
};

export const deleteOrder = async (id: string): Promise<boolean> => {
  const pool = getPool();
  const result = await pool.query(`DELETE FROM orders WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
};
