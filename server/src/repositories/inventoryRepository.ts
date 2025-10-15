import { PoolClient } from 'pg';
import { getPool, withTransaction } from '../lib/database';
import { InventoryItem } from '../types';

type InventoryRow = {
  id: string;
  name: string;
  category: string;
  current_stock: number;
  unit: string;
  reorder_level: number;
  last_restocked: Date | string;
  supplier: string | null;
  cost_per_unit: number;
  created_at: Date | string;
  updated_at: Date | string;
};

const mapRowToInventoryItem = (row: InventoryRow, menuItemIds: string[] = []): InventoryItem => ({
  id: row.id,
  name: row.name,
  category: row.category,
  currentStock: Number(row.current_stock),
  unit: row.unit,
  reorderLevel: Number(row.reorder_level),
  lastRestocked: toIsoString(row.last_restocked),
  supplier: row.supplier ?? undefined,
  costPerUnit: Number(row.cost_per_unit),
  createdAt: toIsoString(row.created_at),
  updatedAt: toIsoString(row.updated_at),
  menuItemIds,
});

const toIsoString = (value: Date | string): string => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return new Date(value).toISOString();
};

export type InventoryInput = {
  name: string;
  category: string;
  currentStock: number;
  unit: string;
  reorderLevel: number;
  lastRestocked: string;
  supplier?: string;
  costPerUnit: number;
  menuItemIds?: string[];
};

export const listInventoryItems = async (): Promise<InventoryItem[]> => {
  const pool = getPool();
  const { rows } = await pool.query<InventoryRow>(`SELECT * FROM inventory_items ORDER BY name`);

  const mappingRows = await pool.query<{ inventory_item_id: string; menu_item_id: string }>(
    `SELECT inventory_item_id, menu_item_id FROM menu_inventory`
  );

  const map = new Map<string, string[]>();
  for (const row of mappingRows.rows) {
    const list = map.get(row.inventory_item_id) ?? [];
    list.push(row.menu_item_id);
    map.set(row.inventory_item_id, list);
  }

  return rows.map((row) => mapRowToInventoryItem(row, map.get(row.id) ?? []));
};

export const createInventoryItem = async (input: InventoryInput): Promise<InventoryItem> => {
  return withTransaction(async (client) => {
    const createdRow = await insertInventoryItem(client, input);

    if (input.menuItemIds && input.menuItemIds.length > 0) {
      await linkInventoryToMenuItems(client, createdRow.id, input.menuItemIds);
    }

    return mapRowToInventoryItem(createdRow, input.menuItemIds ?? []);
  });
};

export const updateInventoryItem = async (
  id: string,
  updates: Partial<InventoryInput>
): Promise<InventoryItem | null> => {
  return withTransaction(async (client) => {
    const existing = await client.query<InventoryRow>(`SELECT * FROM inventory_items WHERE id = $1`, [id]);
    if (existing.rows.length === 0) {
      return null;
    }

    const source = existing.rows[0];
    const nextValues = {
      name: updates.name ?? source.name,
      category: updates.category ?? source.category,
      currentStock: updates.currentStock ?? source.current_stock,
      unit: updates.unit ?? source.unit,
      reorderLevel: updates.reorderLevel ?? source.reorder_level,
      lastRestocked: updates.lastRestocked ?? toIsoString(source.last_restocked),
      supplier: updates.supplier ?? source.supplier ?? undefined,
      costPerUnit: updates.costPerUnit ?? source.cost_per_unit,
    };

    const updated = await client.query<InventoryRow>(
      `UPDATE inventory_items
       SET name = $1,
           category = $2,
           current_stock = $3,
           unit = $4,
           reorder_level = $5,
           last_restocked = $6,
           supplier = $7,
           cost_per_unit = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        nextValues.name,
        nextValues.category,
        nextValues.currentStock,
        nextValues.unit,
        nextValues.reorderLevel,
        nextValues.lastRestocked,
        nextValues.supplier ?? null,
        nextValues.costPerUnit,
        id,
      ]
    );

    if (updates.menuItemIds) {
      await client.query(`DELETE FROM menu_inventory WHERE inventory_item_id = $1`, [id]);
      if (updates.menuItemIds.length > 0) {
        await linkInventoryToMenuItems(client, id, updates.menuItemIds);
      }
    }

    const menuItemIds =
      updates.menuItemIds ??
      (
        await client.query<{ menu_item_id: string }>(
          `SELECT menu_item_id FROM menu_inventory WHERE inventory_item_id = $1`,
          [id]
        )
      ).rows.map((row) => row.menu_item_id);

    return mapRowToInventoryItem(updated.rows[0], menuItemIds);
  });
};

export const deleteInventoryItem = async (id: string): Promise<boolean> => {
  const result = await getPool().query(`DELETE FROM inventory_items WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
};

const insertInventoryItem = async (client: PoolClient, input: InventoryInput): Promise<InventoryRow> => {
  const result = await client.query<InventoryRow>(
    `INSERT INTO inventory_items (
      name,
      category,
      current_stock,
      unit,
      reorder_level,
      last_restocked,
      supplier,
      cost_per_unit
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      input.name,
      input.category,
      input.currentStock,
      input.unit,
      input.reorderLevel,
      input.lastRestocked,
      input.supplier ?? null,
      input.costPerUnit,
    ]
  );

  return result.rows[0];
};

const linkInventoryToMenuItems = async (client: PoolClient, inventoryId: string, menuItemIds: string[]) => {
  if (menuItemIds.length === 0) {
    return;
  }
  const values = menuItemIds
    .map((menuItemId, index) => `($${index * 2 + 1}, $${index * 2 + 2})`)
    .join(', ');

  const parameters = menuItemIds.flatMap((menuItemId) => [menuItemId, inventoryId]);

  await client.query(
    `INSERT INTO menu_inventory (menu_item_id, inventory_item_id)
     VALUES ${values}`,
    parameters
  );
};
