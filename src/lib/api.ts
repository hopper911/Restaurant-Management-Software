import {
  ActivityLog,
  InventoryItem,
  MenuItem,
  Order,
  ScheduledShift,
  Shift,
  StaffMember,
  TimeOffRequest,
} from '../types/restaurant';

const DEFAULT_API_BASE_URL = 'http://localhost:4000/api';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? DEFAULT_API_BASE_URL;

type RequestOptions = RequestInit & { body?: unknown };

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(headers ?? {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...rest,
  });

  if (!response.ok) {
    const message = await extractErrorMessage(response);
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data === 'string') {
      return data;
    }
    if (data?.error) {
      if (typeof data.error === 'string') {
        return data.error;
      }
      if (data.error.message) {
        return data.error.message;
      }
    }
  } catch {
    // ignore JSON errors
  }
  return `Request failed with status ${response.status}`;
}

export type CreateOrderPayload = {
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
  status?: Order['status'];
  items: Array<{
    menuItemId?: string;
    menuItemName: string;
    quantity: number;
    price: number;
    notes?: string;
  }>;
};

export type UpdateOrderPayload = Partial<CreateOrderPayload>;

export type CreateInventoryPayload = {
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

export type UpdateInventoryPayload = Partial<CreateInventoryPayload>;

export type CreateScheduledShiftPayload = {
  staffId: string;
  date: string;
  shiftType: ScheduledShift['shiftType'];
  startTime: string;
  endTime: string;
  notes?: string;
};

export type UpdateScheduledShiftPayload = Partial<CreateScheduledShiftPayload>;

export type CreateMenuItemPayload = {
  name: string;
  category: MenuItem['category'];
  price: number;
  description?: string;
  available?: boolean;
  imageUrl?: string;
  prepTime?: number;
  cost?: number;
  menuItemInventory?: string[];
};

export type UpdateMenuItemPayload = Partial<CreateMenuItemPayload>;

export type CreateTimeOffPayload = {
  staffId: string;
  startDate: string;
  endDate: string;
  reason: string;
  status?: TimeOffRequest['status'];
};

export type UpdateTimeOffPayload = Partial<CreateTimeOffPayload>;

export type CreateActivityPayload = {
  staffId?: string;
  staffName: string;
  action: string;
  details: string;
  type: ActivityLog['type'];
  orderId?: string;
};

export type CreateStaffPayload = {
  name: string;
  email: string;
  role: StaffMember['role'];
  pin: string;
  phone?: string;
  hourlyRate?: number;
  hireDate?: string;
  isActive?: boolean;
};

export const api = {
  // Staff
  getStaff: () => apiRequest<StaffMember[]>('/staff'),
  createStaff: (payload: CreateStaffPayload) =>
    apiRequest<StaffMember>('/staff', { method: 'POST', body: payload }),

  // Orders
  getOrders: () => apiRequest<Order[]>('/orders'),
  createOrder: (payload: CreateOrderPayload) => apiRequest<Order>('/orders', { method: 'POST', body: payload }),
  updateOrder: (id: string, payload: UpdateOrderPayload) =>
    apiRequest<Order>(`/orders/${id}`, { method: 'PUT', body: payload }),
  deleteOrder: (id: string) => apiRequest<void>(`/orders/${id}`, { method: 'DELETE' }),

  // Inventory
  getInventory: () => apiRequest<InventoryItem[]>('/inventory'),
  createInventoryItem: (payload: CreateInventoryPayload) =>
    apiRequest<InventoryItem>('/inventory', { method: 'POST', body: payload }),
  updateInventoryItem: (id: string, payload: UpdateInventoryPayload) =>
    apiRequest<InventoryItem>(`/inventory/${id}`, { method: 'PUT', body: payload }),
  deleteInventoryItem: (id: string) => apiRequest<void>(`/inventory/${id}`, { method: 'DELETE' }),

  // Menu
  getMenuItems: () => apiRequest<MenuItem[]>('/menu'),
  createMenuItem: (payload: CreateMenuItemPayload) =>
    apiRequest<MenuItem>('/menu', { method: 'POST', body: payload }),
  updateMenuItem: (id: string, payload: UpdateMenuItemPayload) =>
    apiRequest<MenuItem>(`/menu/${id}`, { method: 'PUT', body: payload }),
  deleteMenuItem: (id: string) => apiRequest<void>(`/menu/${id}`, { method: 'DELETE' }),

  // Schedule & Time off
  getScheduledShifts: () => apiRequest<ScheduledShift[]>('/schedule/shifts'),
  createScheduledShift: (payload: CreateScheduledShiftPayload) =>
    apiRequest<ScheduledShift>('/schedule/shifts', { method: 'POST', body: payload }),
  updateScheduledShift: (id: string, payload: UpdateScheduledShiftPayload) =>
    apiRequest<ScheduledShift>(`/schedule/shifts/${id}`, { method: 'PUT', body: payload }),
  deleteScheduledShift: (id: string) => apiRequest<void>(`/schedule/shifts/${id}`, { method: 'DELETE' }),

  getTimeOffRequests: () => apiRequest<TimeOffRequest[]>('/schedule/time-off'),
  createTimeOffRequest: (payload: CreateTimeOffPayload) =>
    apiRequest<TimeOffRequest>('/schedule/time-off', { method: 'POST', body: payload }),
  updateTimeOffRequest: (id: string, payload: UpdateTimeOffPayload) =>
    apiRequest<TimeOffRequest>(`/schedule/time-off/${id}`, { method: 'PUT', body: payload }),
  deleteTimeOffRequest: (id: string) =>
    apiRequest<void>(`/schedule/time-off/${id}`, { method: 'DELETE' }),

  // Activity
  getActivityLogs: (limit?: number) =>
    apiRequest<ActivityLog[]>(limit ? `/activity?limit=${limit}` : '/activity'),
  createActivityLog: (payload: CreateActivityPayload) =>
    apiRequest<ActivityLog>('/activity', { method: 'POST', body: payload }),

  // Shifts
  getShifts: (status?: Shift['status']) =>
    apiRequest<Shift[]>(status ? `/shifts?status=${encodeURIComponent(status)}` : '/shifts'),
};
