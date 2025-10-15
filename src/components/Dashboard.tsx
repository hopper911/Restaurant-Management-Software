import { DailyStat, Order } from '../types/restaurant';
import { Card } from './ui/card';
import { DollarSign, ShoppingCart, Clock, ShoppingBag, Truck } from 'lucide-react';

interface DashboardProps {
  stats: DailyStat;
  recentOrders: Order[];
}

export function Dashboard({ stats, recentOrders }: DashboardProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="mt-2">${stats.totalRevenue.toFixed(2)}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <p className="mt-2">{stats.totalOrders}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Active Orders</p>
              <p className="mt-2">{stats.activeOrders}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pickup Orders</p>
              <p className="mt-2">{stats.pickupOrders}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
              <ShoppingBag className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Delivery Orders</p>
              <p className="mt-2">{stats.deliveryOrders}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-pink-100 flex items-center justify-center">
              <Truck className="h-6 w-6 text-pink-600" />
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="mb-4">Recent Orders</h3>
        <div className="space-y-4">
          {recentOrders.map((order) => (
            <div key={order.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="text-sm">#{order.orderNumber}</span>
                  <span className="text-sm text-muted-foreground">{order.customerName}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${
                    order.orderType === 'pickup' ? 'bg-purple-100 text-purple-800' : 'bg-pink-100 text-pink-800'
                  }`}>
                    {order.orderType}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs ${
                    order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    order.status === 'preparing' ? 'bg-blue-100 text-blue-800' :
                    order.status === 'ready' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {order.status}
                  </span>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {order.items.length} items • {order.takenByName}
                </div>
              </div>
              <div className="text-right">
                <p>${order.total.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
