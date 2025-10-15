// Restaurant Management System Schema - Internal Staff Version (Takeout Focused)

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export type OrderType = 'pickup' | 'delivery';

export type MenuCategory = 'appetizers' | 'mains' | 'desserts' | 'beverages' | 'sides';

export type StaffRole = 'admin' | 'manager' | 'kitchen' | 'counter';

export type PaymentMethod = 'cash' | 'credit' | 'debit' | 'mobile';

export type ShiftStatus = 'clocked-in' | 'on-break' | 'clocked-out';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  available: boolean;
  imageUrl?: string;
  prepTime: number;
  cost?: number; // Cost for inventory tracking
  stockCount?: number;
  lowStockThreshold?: number;
}

export interface OrderItem {
  menuItemId: string;
  menuItemName: string;
  quantity: number;
  price: number;
  notes?: string;
}

export interface Payment {
  id: string;
  orderId: string;
  amount: number;
  method: PaymentMethod;
  tip?: number;
  timestamp: string;
  processedBy: string;
}

export interface Order {
  id: string;
  orderNumber: number;
  orderType: OrderType;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  estimatedReadyAt?: string;
  total: number;
  subtotal: number;
  tax: number;
  notes?: string;
  takenById: string;
  takenByName: string;
  payments?: Payment[];
  isPaid: boolean;
  completedAt?: string;
  deliveryAddress?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  email: string;
  phone?: string;
  hourlyRate?: number;
  currentShift?: Shift;
  totalHoursThisWeek: number;
  isActive: boolean;
  hireDate: string;
  pin: string; // For quick clock-in
}

export interface Shift {
  id: string;
  staffId: string;
  staffName: string;
  clockIn: string;
  clockOut?: string;
  breaks: Break[];
  status: ShiftStatus;
  totalHours?: number;
  ordersServed?: number;
  totalSales?: number;
}

export interface Break {
  start: string;
  end?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  unit: string;
  reorderLevel: number;
  lastRestocked: string;
  supplier?: string;
  costPerUnit: number;
  menuItemIds?: string[];
}

export interface DailyStat {
  totalOrders: number;
  totalRevenue: number;
  activeOrders: number;
  pickupOrders: number;
  deliveryOrders: number;
  averageOrderValue: number;
  totalTips?: number;
  averageWaitTime?: number;
  staffOnDuty?: number;
}

export interface CustomerNote {
  id: string;
  tableNumber: number;
  note: string;
  createdBy: string;
  createdAt: string;
  type: 'preference' | 'allergy' | 'vip' | 'complaint' | 'general';
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  staffId: string;
  staffName: string;
  action: string;
  details: string;
  type: 'order' | 'staff' | 'inventory' | 'table' | 'payment' | 'system';
}

export type ScheduleShiftType = 'morning' | 'afternoon' | 'evening' | 'full-day';

export interface ScheduledShift {
  id: string;
  staffId: string;
  staffName: string;
  staffRole: StaffRole;
  date: string;
  shiftType: ScheduleShiftType;
  startTime: string;
  endTime: string;
  notes?: string;
  isTimeOff?: boolean;
  timeOffReason?: string;
}

export interface TimeOffRequest {
  id: string;
  staffId: string;
  staffName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'denied';
  requestedAt: string;
}

export interface ShiftTemplate {
  id: string;
  name: string;
  role: StaffRole;
  startTime: string;
  endTime: string;
  daysOfWeek: number[]; // 0-6, Sunday-Saturday
}
