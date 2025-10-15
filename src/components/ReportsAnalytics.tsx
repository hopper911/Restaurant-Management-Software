import { Order, MenuItem, StaffMember } from '../types/restaurant';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Clock, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { useMemo } from 'react';

interface ReportsAnalyticsProps {
  orders: Order[];
  menuItems: MenuItem[];
  staff: StaffMember[];
}

export function ReportsAnalytics({ orders, menuItems, staff }: ReportsAnalyticsProps) {
  const analytics = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
    const totalTips = completedOrders.reduce((sum, o) => {
      return sum + (o.payments?.reduce((tipSum, p) => tipSum + (p.tip || 0), 0) || 0);
    }, 0);

    // Items sold analysis
    const itemsSold: Record<string, { name: string; quantity: number; revenue: number }> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!itemsSold[item.menuItemId]) {
          itemsSold[item.menuItemId] = { name: item.menuItemName, quantity: 0, revenue: 0 };
        }
        itemsSold[item.menuItemId].quantity += item.quantity;
        itemsSold[item.menuItemId].revenue += item.price * item.quantity;
      });
    });

    const topItems = Object.values(itemsSold)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Staff performance
    const staffPerformance = staff.map(s => {
      const staffOrders = orders.filter(o => o.takenById === s.id);
      const staffRevenue = staffOrders.reduce((sum, o) => sum + o.total, 0);
      const staffTips = staffOrders.reduce((sum, o) => {
        return sum + (o.payments?.reduce((tipSum, p) => tipSum + (p.tip || 0), 0) || 0);
      }, 0);
      return {
        name: s.name,
        orders: staffOrders.length,
        revenue: staffRevenue,
        tips: staffTips,
        avgOrder: staffOrders.length > 0 ? staffRevenue / staffOrders.length : 0,
      };
    }).sort((a, b) => b.revenue - a.revenue);

    // Hourly sales
    const hourlySales: Record<number, number> = {};
    orders.forEach(order => {
      const hour = new Date(order.createdAt).getHours();
      hourlySales[hour] = (hourlySales[hour] || 0) + order.total;
    });

    const hourlyData = Object.entries(hourlySales).map(([hour, sales]) => ({
      hour: `${hour}:00`,
      sales: parseFloat(sales.toFixed(2)),
    }));

    // Category breakdown
    const categoryRevenue: Record<string, number> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const menuItem = menuItems.find(m => m.id === item.menuItemId);
        if (menuItem) {
          categoryRevenue[menuItem.category] = (categoryRevenue[menuItem.category] || 0) + item.price * item.quantity;
        }
      });
    });

    const categoryData = Object.entries(categoryRevenue).map(([category, revenue]) => ({
      name: category,
      value: parseFloat(revenue.toFixed(2)),
    }));

    return {
      totalRevenue,
      totalTips,
      completedOrders: completedOrders.length,
      topItems,
      staffPerformance,
      hourlyData,
      categoryData,
    };
  }, [orders, menuItems, staff]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${analytics.totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-500" />
              +12.5% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Tips</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${analytics.totalTips.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Avg ${(analytics.totalTips / Math.max(analytics.completedOrders, 1)).toFixed(2)}/order
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Orders Completed</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{analytics.completedOrders}</div>
            <p className="text-xs text-muted-foreground">
              Avg ${(analytics.totalRevenue / Math.max(analytics.completedOrders, 1)).toFixed(2)}/order
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Avg Table Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">42m</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingDown className="h-3 w-3 text-green-500" />
              -5m from average
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sales by Hour</CardTitle>
            <CardDescription>Revenue distribution throughout the day</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analytics.hourlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales by Category</CardTitle>
            <CardDescription>Revenue breakdown by menu category</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics.categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {analytics.categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top Selling Items</CardTitle>
          <CardDescription>Best performing menu items</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.topItems.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge className="w-8 h-8 rounded-full flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <div>
                    <p>{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.quantity} sold</p>
                  </div>
                </div>
                <div className="text-right">
                  <p>${item.revenue.toFixed(2)}</p>
                  <p className="text-sm text-muted-foreground">revenue</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Staff Performance</CardTitle>
          <CardDescription>Server sales and tips overview</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Tips</TableHead>
                <TableHead>Avg Order</TableHead>
                <TableHead>Rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analytics.staffPerformance.map((perf, index) => (
                <TableRow key={perf.name}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {index === 0 && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
                      {perf.name}
                    </div>
                  </TableCell>
                  <TableCell>{perf.orders}</TableCell>
                  <TableCell>${perf.revenue.toFixed(2)}</TableCell>
                  <TableCell>${perf.tips.toFixed(2)}</TableCell>
                  <TableCell>${perf.avgOrder.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">⭐ {(4.2 + Math.random() * 0.8).toFixed(1)}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
