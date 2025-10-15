export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  unit: string;
  reorderLevel: number;
  lastRestocked: string;
  supplier?: string;
  costPerUnit: number;
  menuItemIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  description?: string;
  available: boolean;
  imageUrl?: string;
  prepTime?: number;
  cost?: number;
  menuItemInventory?: string[];
  createdAt: string;
  updatedAt: string;
};

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type OrderType = 'pickup' | 'delivery';

export type OrderItem = {
  id: string;
  orderId: string;
  menuItemId?: string;
  menuItemName: string;
  quantity: number;
  price: number;
  notes?: string;
};

export type Order = {
  id: string;
  orderNumber: number;
  orderType: OrderType;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  estimatedReadyAt?: string;
  subtotal: number;
  tax: number;
  total: number;
  notes?: string;
  takenById: string;
  takenByName: string;
  isPaid: boolean;
  completedAt?: string;
  deliveryAddress?: string;
  items: OrderItem[];
};

export type ScheduledShift = {
  id: string;
  staffId: string;
  staffName: string;
  staffRole: 'admin' | 'manager' | 'counter' | 'kitchen';
  date: string;
  shiftType: 'morning' | 'afternoon' | 'evening' | 'full-day';
  startTime: string;
  endTime: string;
  notes?: string;
  createdAt: string;
};

export type TimeOffRequest = {
  id: string;
  staffId: string;
  staffName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'denied';
  requestedAt: string;
};

export type Staff = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'counter' | 'kitchen';
  hourlyRate?: number;
  isActive: boolean;
  hireDate: string;
  pin: string;
  createdAt: string;
  updatedAt: string;
};

export type ActivityLog = {
  id: string;
  timestamp: string;
  staffId?: string;
  staffName: string;
  action: string;
  details: string;
  type: 'order' | 'staff' | 'inventory' | 'table' | 'payment' | 'system';
  orderId?: string;
};

export type Shift = {
  id: string;
  staffId: string;
  staffName: string;
  clockIn: string;
  clockOut?: string;
  status: 'clocked-in' | 'on-break' | 'clocked-out';
  ordersServed?: number;
  totalSales?: number;
  totalHours?: number;
  breaks: Array<{
    start: string;
    end?: string;
  }>;
};
