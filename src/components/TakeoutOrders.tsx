import { useState } from 'react';
import { Order, MenuItem, OrderItem, StaffMember } from '../types/restaurant';
import { CreateOrderPayload } from '../lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { 
  ShoppingBag, 
  Truck, 
  Clock, 
  Phone, 
  User, 
  Plus,
  X,
  Check
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';

interface TakeoutOrdersProps {
  orders: Order[];
  menuItems: MenuItem[];
  currentStaff: StaffMember;
  onCreateOrder: (
    order: Omit<CreateOrderPayload, 'takenById' | 'takenByName'>
  ) => Promise<void>;
  onUpdateStatus: (orderId: string, status: Order['status']) => Promise<void>;
  onCancelOrder: (orderId: string) => Promise<void>;
}

export function TakeoutOrders({ 
  orders, 
  menuItems,
  currentStaff,
  onCreateOrder, 
  onUpdateStatus,
  onCancelOrder 
}: TakeoutOrdersProps) {
  const [showNewOrderDialog, setShowNewOrderDialog] = useState(false);
  const [newOrder, setNewOrder] = useState({
    orderType: 'pickup' as const,
    customerName: '',
    customerPhone: '',
    deliveryAddress: '',
    notes: '',
    items: [] as OrderItem[],
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const activeOrders = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');
  const pendingOrders = activeOrders.filter(o => o.status === 'pending');
  const preparingOrders = activeOrders.filter(o => o.status === 'preparing');
  const readyOrders = activeOrders.filter(o => o.status === 'ready');

  const availableItems = menuItems.filter(item => item.available);
  const categories = ['all', ...new Set(availableItems.map(item => item.category))];
  
  const filteredItems = selectedCategory === 'all' 
    ? availableItems 
    : availableItems.filter(item => item.category === selectedCategory);

  const addItemToOrder = (menuItem: MenuItem) => {
    const existingItem = newOrder.items.find(item => item.menuItemId === menuItem.id);
    if (existingItem) {
      setNewOrder({
        ...newOrder,
        items: newOrder.items.map(item =>
          item.menuItemId === menuItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      });
    } else {
      setNewOrder({
        ...newOrder,
        items: [
          ...newOrder.items,
          {
            menuItemId: menuItem.id,
            menuItemName: menuItem.name,
            quantity: 1,
            price: menuItem.price,
          },
        ],
      });
    }
  };

  const removeItemFromOrder = (menuItemId: string) => {
    setNewOrder({
      ...newOrder,
      items: newOrder.items.filter(item => item.menuItemId !== menuItemId),
    });
  };

  const updateItemQuantity = (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItemFromOrder(menuItemId);
      return;
    }
    setNewOrder({
      ...newOrder,
      items: newOrder.items.map(item =>
        item.menuItemId === menuItemId ? { ...item, quantity } : item
      ),
    });
  };

  const handleSubmitOrder = async () => {
    if (!newOrder.customerName || !newOrder.customerPhone || newOrder.items.length === 0) {
      return;
    }
    if (newOrder.orderType === 'delivery' && !newOrder.deliveryAddress.trim()) {
      return;
    }

    const subtotal = newOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.08;
    const total = subtotal + tax;

    // Calculate estimated ready time (15-30 mins based on order size)
    const estimatedMinutes = 15 + Math.min(newOrder.items.length * 3, 15);
    const estimatedReadyAt = new Date(Date.now() + estimatedMinutes * 60000).toISOString();

    try {
      await onCreateOrder({
        orderType: newOrder.orderType,
        customerName: newOrder.customerName,
        customerPhone: newOrder.customerPhone,
        deliveryAddress: newOrder.orderType === 'delivery' ? newOrder.deliveryAddress : undefined,
        items: newOrder.items,
        status: 'pending',
        estimatedReadyAt,
        subtotal,
        tax,
        total,
        notes: newOrder.notes,
        isPaid: false,
      });

      // Reset form
      setNewOrder({
        orderType: 'pickup',
        customerName: '',
        customerPhone: '',
        deliveryAddress: '',
        notes: '',
        items: [],
      });
      setShowNewOrderDialog(false);
    } catch {
      // errors surfaced via parent toast
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'preparing':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'ready':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTimeElapsed = (createdAt: string) => {
    const elapsed = Date.now() - new Date(createdAt).getTime();
    const minutes = Math.floor(elapsed / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m ago`;
  };

  const OrderCard = ({ order }: { order: Order }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              #{order.orderNumber}
              {order.orderType === 'delivery' ? (
                <Badge variant="outline" className="gap-1">
                  <Truck className="h-3 w-3" />
                  Delivery
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <ShoppingBag className="h-3 w-3" />
                  Pickup
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {order.customerName}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" />
                {order.customerPhone}
              </span>
            </CardDescription>
          </div>
          <Badge className={getStatusColor(order.status)}>
            {order.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Items:</p>
            <div className="space-y-1">
              {order.items.map((item, idx) => (
                <div key={idx} className="text-sm flex justify-between">
                  <span>
                    {item.quantity}x {item.menuItemName}
                  </span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {order.notes && (
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground">Note: {order.notes}</p>
            </div>
          )}

          <div className="pt-2 border-t flex items-center justify-between">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              {getTimeElapsed(order.createdAt)}
            </div>
            <p>${order.total.toFixed(2)}</p>
          </div>

          {order.estimatedReadyAt && order.status === 'preparing' && (
            <div className="text-sm text-muted-foreground">
              Ready: {new Date(order.estimatedReadyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {order.status === 'pending' && (
              <Button 
                size="sm" 
                className="flex-1"
                onClick={() => onUpdateStatus(order.id, 'preparing')}
              >
                Start Preparing
              </Button>
            )}
            {order.status === 'preparing' && (
              <Button 
                size="sm" 
                className="flex-1"
                onClick={() => onUpdateStatus(order.id, 'ready')}
              >
                <Check className="h-4 w-4 mr-1" />
                Mark Ready
              </Button>
            )}
            {order.status === 'ready' && (
              <Button 
                size="sm" 
                className="flex-1"
                onClick={() => onUpdateStatus(order.id, 'completed')}
              >
                Complete Order
              </Button>
            )}
            {order.status !== 'completed' && order.status !== 'cancelled' && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onCancelOrder(order.id)}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Takeout Orders</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {activeOrders.length} active orders
          </p>
        </div>
        <Dialog open={showNewOrderDialog} onOpenChange={setShowNewOrderDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Order
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>Create New Order</DialogTitle>
              <DialogDescription>Take a new takeout or delivery order</DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Left side - Customer info and cart */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Order Type</Label>
                  <Select 
                    value={newOrder.orderType} 
                    onValueChange={(value: 'pickup' | 'delivery') => 
                      setNewOrder({ ...newOrder, orderType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pickup">Pickup</SelectItem>
                      <SelectItem value="delivery">Delivery</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Customer Name</Label>
                  <Input
                    value={newOrder.customerName}
                    onChange={(e) => setNewOrder({ ...newOrder, customerName: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input
                    value={newOrder.customerPhone}
                    onChange={(e) => setNewOrder({ ...newOrder, customerPhone: e.target.value })}
                    placeholder="(555) 123-4567"
                  />
                </div>

                {newOrder.orderType === 'delivery' && (
                  <div className="space-y-2">
                    <Label>Delivery Address</Label>
                    <Textarea
                      value={newOrder.deliveryAddress}
                      onChange={(e) => setNewOrder({ ...newOrder, deliveryAddress: e.target.value })}
                      placeholder="123 Main St, City, State 12345"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Order Notes (Optional)</Label>
                  <Textarea
                    value={newOrder.notes}
                    onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })}
                    placeholder="Special instructions..."
                  />
                </div>

                <div className="border rounded-lg p-4">
                  <h3 className="mb-3">Order Summary</h3>
                  {newOrder.items.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No items added
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {newOrder.items.map((item) => (
                        <div key={item.menuItemId} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-6 w-6 p-0"
                                onClick={() => updateItemQuantity(item.menuItemId, item.quantity - 1)}
                              >
                                -
                              </Button>
                              <span className="w-6 text-center">{item.quantity}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-6 w-6 p-0"
                                onClick={() => updateItemQuantity(item.menuItemId, item.quantity + 1)}
                              >
                                +
                              </Button>
                            </div>
                            <span>{item.menuItemName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={() => removeItemFromOrder(item.menuItemId)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      <div className="pt-2 border-t space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal:</span>
                          <span>
                            ${newOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Tax (8%):</span>
                          <span>
                            ${(newOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 0.08).toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total:</span>
                          <span>
                            ${(newOrder.items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 1.08).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Button 
                  className="w-full" 
                  onClick={handleSubmitOrder}
                  disabled={
                    !newOrder.customerName ||
                    !newOrder.customerPhone ||
                    newOrder.items.length === 0 ||
                    (newOrder.orderType === 'delivery' && !newOrder.deliveryAddress.trim())
                  }
                >
                  Create Order
                </Button>
              </div>

              {/* Right side - Menu items */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Select Items</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-2">
                    {filteredItems.map((item) => (
                      <Button
                        key={item.id}
                        variant="outline"
                        className="w-full justify-between h-auto py-3"
                        onClick={() => addItemToOrder(item)}
                      >
                        <div className="text-left">
                          <div>{item.name}</div>
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span>${item.price.toFixed(2)}</span>
                          <Plus className="h-4 w-4" />
                        </div>
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeOrders.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <h3 className="mb-3 flex items-center gap-2">
                <Badge variant="outline" className="bg-yellow-100">Pending</Badge>
                <span className="text-sm text-muted-foreground">({pendingOrders.length})</span>
              </h3>
              <div className="space-y-3">
                {pendingOrders.map(order => (
                  <OrderCard key={order.id} order={order} />
                ))}
                {pendingOrders.length === 0 && (
                  <Card className="p-6 text-center text-muted-foreground">
                    No pending orders
                  </Card>
                )}
              </div>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2">
                <Badge variant="outline" className="bg-blue-100">Preparing</Badge>
                <span className="text-sm text-muted-foreground">({preparingOrders.length})</span>
              </h3>
              <div className="space-y-3">
                {preparingOrders.map(order => (
                  <OrderCard key={order.id} order={order} />
                ))}
                {preparingOrders.length === 0 && (
                  <Card className="p-6 text-center text-muted-foreground">
                    No orders preparing
                  </Card>
                )}
              </div>
            </div>

            <div>
              <h3 className="mb-3 flex items-center gap-2">
                <Badge variant="outline" className="bg-green-100">Ready</Badge>
                <span className="text-sm text-muted-foreground">({readyOrders.length})</span>
              </h3>
              <div className="space-y-3">
                {readyOrders.map(order => (
                  <OrderCard key={order.id} order={order} />
                ))}
                {readyOrders.length === 0 && (
                  <Card className="p-6 text-center text-muted-foreground">
                    No orders ready
                  </Card>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="completed">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders
              .filter(o => o.status === 'completed')
              .reverse()
              .slice(0, 20)
              .map(order => (
                <OrderCard key={order.id} order={order} />
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
