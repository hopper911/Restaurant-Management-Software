import { useState, useMemo, useEffect, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dashboard } from './components/Dashboard';
import { TakeoutOrders } from './components/TakeoutOrders';
import { MenuManagement } from './components/MenuManagement';
import { StaffLogin } from './components/StaffLogin';
import { StaffManagement } from './components/StaffManagement';
import { InventoryManagement } from './components/InventoryManagement';
import { ReportsAnalytics } from './components/ReportsAnalytics';
import { StaffScheduling } from './components/StaffScheduling';
import { 
  Order, 
  MenuItem, 
  OrderStatus, 
  DailyStat, 
  StaffMember,
  Shift,
  InventoryItem,
  ActivityLog as ActivityLogType,
  ScheduledShift,
  TimeOffRequest
} from './types/restaurant';
import {
  LayoutDashboard,
  ShoppingBag,
  Menu,
  UserCog,
  Package,
  TrendingUp,
  CalendarDays,
  LogOut,
  Shield,
} from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { api, CreateOrderPayload } from './lib/api';

export default function App() {
  const [currentStaff, setCurrentStaff] = useState<StaffMember | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogType[]>([]);
  const [scheduledShifts, setScheduledShifts] = useState<ScheduledShift[]>([]);
  const [timeOffRequests, setTimeOffRequests] = useState<TimeOffRequest[]>([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setIsLoading(true);
        setLoadError(null);

        let [
          staffResponse,
          ordersResponse,
          inventoryResponse,
          scheduledResponse,
          timeOffResponse,
          activityResponse,
          menuResponse,
          shiftResponse,
        ] = await Promise.all([
          api.getStaff(),
          api.getOrders(),
          api.getInventory(),
          api.getScheduledShifts(),
          api.getTimeOffRequests(),
          api.getActivityLogs(),
          api.getMenuItems(),
          api.getShifts(),
        ]);

        if (staffResponse.length === 0) {
          try {
            const demoStaff = await api.createStaff({
              name: 'Sarah Johnson',
              email: 'sarah.j@restaurant.com',
              role: 'manager',
              pin: '1234',
              phone: '555-0101',
              hireDate: '2023-01-15',
              hourlyRate: 25,
              isActive: true,
            });
            staffResponse = [demoStaff];
            toast.info('Created demo staff account. PIN: 1234');
          } catch (createError) {
            const message =
              createError instanceof Error
                ? `Failed to provision demo staff account: ${createError.message}`
                : 'Failed to provision demo staff account';
            setLoadError(message);
            toast.error(message);
          }
        }

        if (cancelled) {
          return;
        }

        setStaff(
          staffResponse.map((member) => ({
            ...member,
            totalHoursThisWeek: member.totalHoursThisWeek ?? 0,
          }))
        );
        setOrders(
          ordersResponse.map((order) => ({
            ...order,
          }))
        );
        setInventory(inventoryResponse);
        setMenuItems(menuResponse);
        setShifts(shiftResponse);
        setScheduledShifts(scheduledResponse);
        setTimeOffRequests(timeOffResponse);
        setActivityLogs(activityResponse);
        // Keep the login screen — do not auto-select a staff member
      } catch (error) {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : 'Failed to load data';
          setLoadError(message);
          toast.error(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const syncMenuItemsFromInventory = (
    inventoryItem: InventoryItem,
    previousMenuItemIds?: string[]
  ) => {
    const currentLinks = inventoryItem.menuItemIds ?? [];
    const previousLinks = previousMenuItemIds ?? [];

    if (currentLinks.length === 0 && previousLinks.length === 0) {
      return;
    }

    setMenuItems(prev =>
      prev.map(menuItem => {
        const wasLinked = previousLinks.includes(menuItem.id);
        const isLinked = currentLinks.includes(menuItem.id);

        if (!wasLinked && !isLinked) {
          return menuItem;
        }

        if (isLinked) {
          const newStock = inventoryItem.currentStock;
          const isAvailable = newStock > 0;
          return {
            ...menuItem,
            stockCount: newStock,
            available: isAvailable,
          };
        }

        // Link removed, leave existing stock/availability untouched for now
        return menuItem;
      })
    );
  };

  // Calculate daily stats
  const stats = useMemo<DailyStat>(() => {
    const activeOrders = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
    const completedOrders = orders.filter(o => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, order) => sum + order.total, 0);
    const pickupOrders = orders.filter(o => o.orderType === 'pickup').length;
    const deliveryOrders = orders.filter(o => o.orderType === 'delivery').length;
    const totalTips = completedOrders.reduce((sum, order) => {
      return sum + (order.payments?.reduce((tipSum, p) => tipSum + (p.tip || 0), 0) || 0);
    }, 0);

    return {
      totalOrders: orders.length,
      totalRevenue,
      activeOrders: activeOrders.length,
      pickupOrders,
      deliveryOrders,
      averageOrderValue: completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0,
      totalTips,
      staffOnDuty: shifts.filter(s => s.status === 'clocked-in').length,
    };
  }, [orders, shifts]);

  const handleLogin = (staffMember: StaffMember) => {
    setCurrentStaff(staffMember);
    void addActivityLog(staffMember.id, staffMember.name, 'Logged In', 'User logged into the system', 'staff');
    toast.success(`Welcome back, ${staffMember.name}!`);
  };

  const handleLogout = () => {
    if (currentStaff) {
      void addActivityLog(currentStaff.id, currentStaff.name, 'Logged Out', 'User logged out of the system', 'staff');
      toast.info(`Goodbye, ${currentStaff.name}`);
    }
    setCurrentStaff(null);
    setActiveTab('dashboard');
  };

  const addActivityLog = useCallback(
    async (
      staffId: string | undefined,
      staffName: string,
      action: string,
      details: string,
      type: ActivityLogType['type'],
      orderId?: string
    ) => {
      try {
        const entry = await api.createActivityLog({
          staffId,
          staffName,
          action,
          details,
          type,
          orderId,
        });
        setActivityLogs((prev) => [entry, ...prev]);
      } catch (error) {
        console.error('Failed to record activity log', error);
      }
    },
    []
  );

  const handleCreateOrder = async (
    orderData: Omit<CreateOrderPayload, 'takenById' | 'takenByName'>
  ) => {
    if (!currentStaff) return;

    try {
      const payload: CreateOrderPayload = {
        ...orderData,
        takenById: currentStaff.id,
        takenByName: currentStaff.name,
      };

      const created = await api.createOrder(payload);
      setOrders((prev) => [created, ...prev]);

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Created Order',
        `Order #${created.orderNumber} for ${created.customerName} (${created.orderType})`,
        'order',
        created.id
      );

      toast.success(`Order #${created.orderNumber} created for ${created.customerName}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create order';
      toast.error(message);
    }
  };

  const handleOrderStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    if (!currentStaff) return;

    try {
      const updated = await api.updateOrder(orderId, { status: newStatus });
      setOrders((prev) => prev.map((order) => (order.id === orderId ? updated : order)));

      if (newStatus === 'completed') {
        toast.success(`Order #${updated.orderNumber} completed`);
      } else if (newStatus === 'preparing') {
        toast.info(`Order #${updated.orderNumber} is now being prepared`);
      } else if (newStatus === 'ready') {
        toast.success(`Order #${updated.orderNumber} is ready for ${updated.orderType}`);
      }

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Updated Order Status',
        `Order #${updated.orderNumber} status changed to ${newStatus}`,
        'order',
        updated.id
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update order status';
      toast.error(message);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!currentStaff) return;

    const order = orders.find((o) => o.id === orderId);
    if (!order) return;

    try {
      const updated = await api.updateOrder(orderId, { status: 'cancelled' });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Cancelled Order',
        `Order #${updated.orderNumber} cancelled`,
        'order',
        updated.id
      );

      toast.info(`Order #${updated.orderNumber} cancelled`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to cancel order';
      toast.error(message);
    }
  };

  const handleToggleMenuAvailability = async (itemId: string) => {
    if (!currentStaff) return;

    const item = menuItems.find((i) => i.id === itemId);
    if (!item) return;

    const nextAvailability = !item.available;

    try {
      const updated = await api.updateMenuItem(itemId, { available: nextAvailability });
      setMenuItems((prev) => prev.map((menuItem) => (menuItem.id === itemId ? updated : menuItem)));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Updated Menu Item',
        `${updated.name} marked as ${updated.available ? 'available' : 'unavailable'}`,
        'inventory'
      );

      toast.success(`${updated.name} marked as ${updated.available ? 'available' : 'unavailable'}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update menu item availability';
      toast.error(message);
    }
  };

  const handleAddMenuItem = async (item: Parameters<typeof api.createMenuItem>[0]) => {
    if (!currentStaff) return;

    try {
      const created = await api.createMenuItem(item);
      setMenuItems((prev) => [created, ...prev]);

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Added Menu Item',
        `${created.name} added to the menu`,
        'inventory'
      );

      toast.success(`${created.name} added to the menu`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add menu item';
      toast.error(message);
      throw error;
    }
  };

  const handleUpdateMenuItem = async (
    itemId: string,
    updates: Parameters<typeof api.updateMenuItem>[1]
  ) => {
    if (!currentStaff) return;

    try {
      const updated = await api.updateMenuItem(itemId, updates);
      setMenuItems((prev) => prev.map((menuItem) => (menuItem.id === itemId ? updated : menuItem)));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Updated Menu Item',
        `${updated.name} details updated`,
        'inventory'
      );

      toast.success(`${updated.name} updated`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update menu item';
      toast.error(message);
      throw error;
    }
  };

  const handleDeleteMenuItem = async (itemId: string) => {
    if (!currentStaff) return;

    const item = menuItems.find((menuItem) => menuItem.id === itemId);
    if (!item) return;

    try {
      await api.deleteMenuItem(itemId);
      setMenuItems((prev) => prev.filter((menuItem) => menuItem.id !== itemId));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Removed Menu Item',
        `${item.name} removed from the menu`,
        'inventory'
      );

      toast.info(`${item.name} removed from the menu`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete menu item';
      toast.error(message);
    }
  };

  const handleAddInventoryItem = async (item: Parameters<typeof api.createInventoryItem>[0]) => {
    if (!currentStaff) return;

    try {
      const created = await api.createInventoryItem(item);
      setInventory((prev) => [created, ...prev]);
      syncMenuItemsFromInventory(created);

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Added Inventory Item',
        `${created.name} added to inventory`,
        'inventory'
      );

      toast.success(`${created.name} added to inventory`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add inventory item';
      toast.error(message);
    }
  };

  const handleUpdateInventoryItem = async (
    itemId: string,
    updates: Parameters<typeof api.updateInventoryItem>[1]
  ) => {
    if (!currentStaff) return;

    const existingItem = inventory.find((item) => item.id === itemId);
    if (!existingItem) return;

    try {
      const updated = await api.updateInventoryItem(itemId, updates);
      setInventory((prev) => prev.map((item) => (item.id === itemId ? updated : item)));
      syncMenuItemsFromInventory(updated, existingItem.menuItemIds);

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Updated Inventory Item',
        `${updated.name} details updated`,
        'inventory'
      );

      toast.success(`${updated.name} updated`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update inventory item';
      toast.error(message);
    }
  };

  const handleDeleteInventoryItem = async (itemId: string) => {
    if (!currentStaff) return;

    const itemToDelete = inventory.find((item) => item.id === itemId);
    if (!itemToDelete) return;

    try {
      await api.deleteInventoryItem(itemId);
      setInventory((prev) => prev.filter((item) => item.id !== itemId));
      if (itemToDelete.menuItemIds?.length) {
        setMenuItems((prev) =>
          prev.map((menuItem) =>
            itemToDelete.menuItemIds?.includes(menuItem.id)
              ? {
                  ...menuItem,
                  available: false,
                  stockCount: 0,
                }
              : menuItem
          )
        );
      }

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Removed Inventory Item',
        `${itemToDelete.name} removed from inventory`,
        'inventory'
      );

      toast.info(`${itemToDelete.name} removed from inventory`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete inventory item';
      toast.error(message);
    }
  };

  const shiftTypeDefaults: Record<ScheduledShift['shiftType'], { start: string; end: string }> = {
    morning: { start: '08:00', end: '16:00' },
    afternoon: { start: '12:00', end: '20:00' },
    evening: { start: '16:00', end: '23:00' },
    'full-day': { start: '10:00', end: '22:00' },
  };

  type NewScheduledShiftInput = {
    staffId: string;
    date: string;
    shiftType: ScheduledShift['shiftType'];
    startTime?: string;
    endTime?: string;
    notes?: string;
  };

  const handleCreateScheduledShift = async (input: NewScheduledShiftInput) => {
    if (!currentStaff) return;

    const staffMember = staff.find((member) => member.id === input.staffId);
    if (!staffMember) return;

    const defaults = shiftTypeDefaults[input.shiftType] ?? shiftTypeDefaults['morning'];
    const startTime = input.startTime ?? defaults.start;
    const endTime = input.endTime ?? defaults.end;

    try {
      const created = await api.createScheduledShift({
        staffId: staffMember.id,
        date: input.date,
        shiftType: input.shiftType,
        startTime,
        endTime,
        notes: input.notes,
      });

      setScheduledShifts((prev) => [...prev, created]);

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Scheduled Shift',
        `Scheduled ${created.staffName} (${created.staffRole}) on ${new Date(created.date).toLocaleDateString('en-US')}`,
        'staff'
      );

      toast.success(`Shift added for ${created.staffName}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create shift';
      toast.error(message);
    }
  };

  type UpdateScheduledShiftInput = Partial<Omit<ScheduledShift, 'id' | 'staffName' | 'staffRole'>>;

  const handleUpdateScheduledShift = async (shiftId: string, updates: UpdateScheduledShiftInput) => {
    if (!currentStaff) return;

    try {
      const updated = await api.updateScheduledShift(shiftId, updates);
      setScheduledShifts((prev) => prev.map((shift) => (shift.id === shiftId ? updated : shift)));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Updated Shift',
        `Updated shift for ${updated.staffName}`,
        'staff'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update shift';
      toast.error(message);
    }
  };

  const handleDeleteScheduledShift = async (shiftId: string) => {
    if (!currentStaff) return;

    const shift = scheduledShifts.find((s) => s.id === shiftId);
    if (!shift) return;

    try {
      await api.deleteScheduledShift(shiftId);
      setScheduledShifts((prev) => prev.filter((s) => s.id !== shiftId));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Removed Shift',
        `Removed shift for ${shift.staffName}`,
        'staff'
      );

      toast.info(`Shift removed for ${shift.staffName}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete shift';
      toast.error(message);
    }
  };

  // Not logged in - show login screen
  if (isLoading) {
    return (
      <>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <p className="text-muted-foreground">Loading data…</p>
        </div>
        <Toaster />
      </>
    );
  }

  if (!currentStaff) {
    return (
      <>
        {loadError && (
          <div className="max-w-md mx-auto mt-6 text-center text-sm text-destructive">
            {loadError}
          </div>
        )}
        <StaffLogin staff={staff} onLogin={handleLogin} />
        <Toaster />
      </>
    );
  }

  const handleApproveTimeOff = async (requestId: string) => {
    if (!currentStaff) return;

    try {
      const updated = await api.updateTimeOffRequest(requestId, { status: 'approved' });
      setTimeOffRequests((prev) => prev.map((req) => (req.id === requestId ? updated : req)));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Approved Time Off',
        `Approved time-off request for ${updated.staffName}`,
        'staff'
      );

      toast.success('Time-off request approved');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to approve time off';
      toast.error(message);
    }
  };

  const handleDenyTimeOff = async (requestId: string) => {
    if (!currentStaff) return;

    try {
      const updated = await api.updateTimeOffRequest(requestId, { status: 'denied' });
      setTimeOffRequests((prev) => prev.map((req) => (req.id === requestId ? updated : req)));

      void addActivityLog(
        currentStaff.id,
        currentStaff.name,
        'Denied Time Off',
        `Denied time-off request for ${updated.staffName}`,
        'staff'
      );

      toast.info('Time-off request denied');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to deny time off';
      toast.error(message);
    }
  };

  // Check permissions
  const canAccessStaff = ['admin', 'manager'].includes(currentStaff.role);
  const canAccessInventory = ['admin', 'manager'].includes(currentStaff.role);
  const canAccessReports = ['admin', 'manager'].includes(currentStaff.role);
  const canAccessScheduling = ['admin', 'manager'].includes(currentStaff.role);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1>Takeout Staff Portal - Internal Use Only</h1>
                <Shield className="h-5 w-5 text-red-500" />
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="flex items-center gap-2">
                  <p className="text-sm">{currentStaff.name}</p>
                  <Badge variant="outline">{currentStaff.role}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">Today's Revenue: ${stats.totalRevenue.toFixed(2)}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {loadError && (
          <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {loadError}
          </div>
        )}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-7 mb-8">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="menu" className="flex items-center gap-2">
              <Menu className="h-4 w-4" />
              <span className="hidden sm:inline">Menu</span>
            </TabsTrigger>
            {canAccessStaff && (
              <TabsTrigger value="staff" className="flex items-center gap-2">
                <UserCog className="h-4 w-4" />
                <span className="hidden sm:inline">Staff</span>
              </TabsTrigger>
            )}
            {canAccessScheduling && (
              <TabsTrigger value="scheduling" className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                <span className="hidden sm:inline">Schedule</span>
              </TabsTrigger>
            )}
            {canAccessInventory && (
              <TabsTrigger value="inventory" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                <span className="hidden sm:inline">Inventory</span>
              </TabsTrigger>
            )}
            {canAccessReports && (
              <TabsTrigger value="reports" className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                <span className="hidden sm:inline">Reports</span>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="dashboard">
            <Dashboard 
              stats={stats} 
              recentOrders={orders.slice().reverse().slice(0, 10)} 
            />
          </TabsContent>

          <TabsContent value="orders">
            <TakeoutOrders 
              orders={orders}
              menuItems={menuItems}
              currentStaff={currentStaff}
              onCreateOrder={handleCreateOrder}
              onUpdateStatus={handleOrderStatusChange}
              onCancelOrder={handleCancelOrder}
            />
          </TabsContent>

          <TabsContent value="menu">
            <MenuManagement
              menuItems={menuItems}
              onToggleAvailability={handleToggleMenuAvailability}
              onAddItem={handleAddMenuItem}
              onUpdateItem={handleUpdateMenuItem}
              onDeleteItem={handleDeleteMenuItem}
            />
          </TabsContent>

          {canAccessStaff && (
            <TabsContent value="staff">
              <StaffManagement 
                staff={staff} 
                shifts={shifts} 
              />
            </TabsContent>
          )}

          {canAccessScheduling && (
            <TabsContent value="scheduling">
              <StaffScheduling 
                schedule={scheduledShifts} 
                staff={staff} 
                timeOffRequests={timeOffRequests}
                onCreateShift={handleCreateScheduledShift}
                onUpdateShift={handleUpdateScheduledShift}
                onDeleteShift={handleDeleteScheduledShift}
                onApproveTimeOff={handleApproveTimeOff}
                onDenyTimeOff={handleDenyTimeOff}
              />
            </TabsContent>
          )}

          {canAccessInventory && (
            <TabsContent value="inventory">
              <InventoryManagement 
                inventory={inventory} 
                menuItems={menuItems}
                onAddItem={handleAddInventoryItem}
                onUpdateItem={handleUpdateInventoryItem}
                onDeleteItem={handleDeleteInventoryItem}
              />
            </TabsContent>
          )}

          {canAccessReports && (
            <TabsContent value="reports">
              <ReportsAnalytics 
                orders={orders} 
                menuItems={menuItems} 
                staff={staff} 
              />
            </TabsContent>
          )}
        </Tabs>
      </main>

      <Toaster />
    </div>
  );
}
