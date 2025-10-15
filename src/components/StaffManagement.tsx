import { StaffMember, Shift } from '../types/restaurant';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Clock, DollarSign, TrendingUp, Users, UserCheck, UserX } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';

interface StaffManagementProps {
  staff: StaffMember[];
  shifts: Shift[];
  onClockIn?: (staffId: string) => void;
  onClockOut?: (staffId: string) => void;
}

export function StaffManagement({ staff, shifts }: StaffManagementProps) {
  const activeShifts = shifts.filter(s => s.status === 'clocked-in');
  const totalStaffHoursThisWeek = staff.reduce((sum, s) => sum + s.totalHoursThisWeek, 0);

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-purple-500',
      manager: 'bg-blue-500',
      server: 'bg-green-500',
      kitchen: 'bg-orange-500',
      host: 'bg-pink-500',
    };
    return colors[role] || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Active Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{staff.filter(s => s.isActive).length}</div>
            <p className="text-xs text-muted-foreground">
              {activeShifts.length} clocked in now
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">On Duty</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{activeShifts.length}</div>
            <p className="text-xs text-muted-foreground">
              Staff members working
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Weekly Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{totalStaffHoursThisWeek.toFixed(1)}h</div>
            <p className="text-xs text-muted-foreground">
              Total across all staff
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Labor Cost</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              ${staff.reduce((sum, s) => sum + (s.hourlyRate || 0) * s.totalHoursThisWeek, 0).toFixed(0)}
            </div>
            <p className="text-xs text-muted-foreground">
              This week estimate
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Shifts</CardTitle>
          <CardDescription>Staff members currently clocked in</CardDescription>
        </CardHeader>
        <CardContent>
          {activeShifts.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No active shifts</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Staff</TableHead>
                  <TableHead>Clock In</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Sales</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeShifts.map((shift) => {
                  const duration = (Date.now() - new Date(shift.clockIn).getTime()) / 3600000;
                  return (
                    <TableRow key={shift.id}>
                      <TableCell>{shift.staffName}</TableCell>
                      <TableCell>
                        {new Date(shift.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                      <TableCell>{duration.toFixed(1)}h</TableCell>
                      <TableCell>{shift.ordersServed || 0}</TableCell>
                      <TableCell>${shift.totalSales?.toFixed(2) || '0.00'}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Staff</CardTitle>
          <CardDescription>Manage staff members and view performance</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Hours (Week)</TableHead>
                <TableHead>Hourly Rate</TableHead>
                <TableHead>Est. Pay</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <div>
                      <div>{member.name}</div>
                      <div className="text-xs text-muted-foreground">{member.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRoleBadgeColor(member.role)}>
                      {member.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {member.isActive ? (
                      <Badge variant="outline" className="border-green-500 text-green-500">
                        <UserCheck className="h-3 w-3 mr-1" />
                        Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="border-red-500 text-red-500">
                        <UserX className="h-3 w-3 mr-1" />
                        Inactive
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{member.totalHoursThisWeek}h</TableCell>
                  <TableCell>${member.hourlyRate?.toFixed(2)}/hr</TableCell>
                  <TableCell>
                    ${((member.hourlyRate || 0) * member.totalHoursThisWeek).toFixed(2)}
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
