import { PoolClient } from 'pg';
import { getPool, withTransaction } from '../lib/database';
import { MenuItem } from '../types';

type MenuRow = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string | null;
  available: boolean;
  image_url: string | null;
  prep_time: number | null;
  cost: number | null;
  created_at: Date | string;
  updated_at: Date | string;
};

const toIsoString = (value: Date | string): string => {
  if (value instanceof Date) {
    return value.toISOString();
  }
  return new Date(value).toISOString();
};

const mapRowToMenuItem = (row: MenuRow, inventoryIds: string[] = []): MenuItem => ({
  id: row.id,
  name: row.name,
  category: row.category,
  price: Number(row.price),
  description: row.description ?? undefined,
  available: row.available,
  imageUrl: row.image_url ?? undefined,
  prepTime: row.prep_time ?? undefined,
  cost: row.cost ?? undefined,
  menuItemInventory: inventoryIds,
  createdAt: toIsoString(row.created_at),
  updatedAt: toIsoString(row.updated_at),
});

export type CreateMenuItemInput = {
  name: string;
  category: string;
  price: number;
  description?: string;
  available?: boolean;
  imageUrl?: string;
  prepTime?: number;
  cost?: number;
  menuItemInventory?: string[];
};

export type UpdateMenuItemInput = Partial<CreateMenuItemInput>;

const insertMenuInventoryLinks = async (
  client: PoolClient,
  menuItemId: string,
  inventoryIds: string[]
) => {
  if (inventoryIds.length === 0) {
    return;
  }

  const values = inventoryIds
    .map((_id, index) => `($${index * 2 + 1}, $${index * 2 + 2})`)
    .join(', ');

  const parameters = inventoryIds.flatMap((inventoryId) => [menuItemId, inventoryId]);

  await client.query(
    `INSERT INTO menu_inventory (menu_item_id, inventory_item_id)
     VALUES ${values}`,
    parameters
  );
};

export const listMenuItems = async (): Promise<MenuItem[]> => {
  const pool = getPool();
  const { rows } = await pool.query<MenuRow>(`SELECT * FROM menu_items ORDER BY category, name`);

  if (rows.length === 0) {
    return [];
  }

  const menuIds = rows.map((row) => row.id);
  const mappingRows = await pool.query<{ menu_item_id: string; inventory_item_id: string }>(
    `SELECT menu_item_id, inventory_item_id FROM menu_inventory WHERE menu_item_id = ANY($1::uuid[])`,
    [menuIds]
  );

  const inventoryMap = new Map<string, string[]>();
  for (const row of mappingRows.rows) {
    const list = inventoryMap.get(row.menu_item_id) ?? [];
    list.push(row.inventory_item_id);
    inventoryMap.set(row.menu_item_id, list);
  }

  return rows.map((row) => mapRowToMenuItem(row, inventoryMap.get(row.id) ?? []));
};

export const getMenuItemById = async (id: string): Promise<MenuItem | null> => {
  const pool = getPool();
  const { rows } = await pool.query<MenuRow>(`SELECT * FROM menu_items WHERE id = $1`, [id]);
  if (rows.length === 0) {
    return null;
  }

  const inventoryLinks = await pool.query<{ inventory_item_id: string }>(
    `SELECT inventory_item_id FROM menu_inventory WHERE menu_item_id = $1`,
    [id]
  );

  return mapRowToMenuItem(rows[0], inventoryLinks.rows.map((row) => row.inventory_item_id));
};

export const createMenuItem = async (input: CreateMenuItemInput): Promise<MenuItem> => {
  return withTransaction(async (client) => {
    const { rows } = await client.query<MenuRow>(
      `INSERT INTO menu_items (
        name,
        category,
        price,
        description,
        available,
        image_url,
        prep_time,
        cost
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        input.name,
        input.category,
        input.price,
        input.description ?? null,
        input.available ?? true,
        input.imageUrl ?? null,
        input.prepTime ?? null,
        input.cost ?? null,
      ]
    );

    const created = rows[0];

    if (input.menuItemInventory && input.menuItemInventory.length > 0) {
      await insertMenuInventoryLinks(client, created.id, input.menuItemInventory);
    }

    return mapRowToMenuItem(created, input.menuItemInventory ?? []);
  });
};

export const updateMenuItem = async (
  id: string,
  updates: UpdateMenuItemInput
): Promise<MenuItem | null> => {
  return withTransaction(async (client) => {
    const existing = await client.query<MenuRow>(`SELECT * FROM menu_items WHERE id = $1`, [id]);
    if (existing.rows.length === 0) {
      return null;
    }

    const source = existing.rows[0];

    const nextValues = {
      name: updates.name ?? source.name,
      category: updates.category ?? source.category,
      price: updates.price ?? source.price,
      description: updates.description ?? source.description,
      available: updates.available ?? source.available,
      imageUrl: updates.imageUrl ?? source.image_url,
      prepTime: updates.prepTime ?? source.prep_time,
      cost: updates.cost ?? source.cost,
    };

    const { rows } = await client.query<MenuRow>(
      `UPDATE menu_items
       SET name = $1,
           category = $2,
           price = $3,
           description = $4,
           available = $5,
           image_url = $6,
           prep_time = $7,
           cost = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        nextValues.name,
        nextValues.category,
        nextValues.price,
        nextValues.description ?? null,
        nextValues.available,
        nextValues.imageUrl ?? null,
        nextValues.prepTime ?? null,
        nextValues.cost ?? null,
        id,
      ]
    );

    if (updates.menuItemInventory) {
      await client.query(`DELETE FROM menu_inventory WHERE menu_item_id = $1`, [id]);
      if (updates.menuItemInventory.length > 0) {
        await insertMenuInventoryLinks(client, id, updates.menuItemInventory);
      }
    }

    const inventoryIds =
      updates.menuItemInventory ??
      (
        await client.query<{ inventory_item_id: string }>(
          `SELECT inventory_item_id FROM menu_inventory WHERE menu_item_id = $1`,
          [id]
        )
      ).rows.map((row) => row.inventory_item_id);

    return mapRowToMenuItem(rows[0], inventoryIds);
  });
};

export const deleteMenuItem = async (id: string): Promise<boolean> => {
  const pool = getPool();
  const result = await pool.query(`DELETE FROM menu_items WHERE id = $1`, [id]);
  return (result.rowCount ?? 0) > 0;
};
