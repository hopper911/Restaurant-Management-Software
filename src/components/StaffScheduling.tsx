import { useState, useMemo, useCallback } from 'react';
import { ScheduledShift, StaffMember, TimeOffRequest, ScheduleShiftType } from '../types/restaurant';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, Clock, User, AlertCircle, Plus, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';

interface StaffSchedulingProps {
  schedule: ScheduledShift[];
  staff: StaffMember[];
  timeOffRequests: TimeOffRequest[];
  onCreateShift?: (shift: {
    staffId: string;
    date: string;
    shiftType: ScheduleShiftType;
    startTime: string;
    endTime: string;
    notes?: string;
  }) => Promise<void>;
  onUpdateShift?: (
    shiftId: string,
    updates: Partial<Omit<ScheduledShift, 'id' | 'staffName' | 'staffRole'>>
  ) => Promise<void>;
  onDeleteShift?: (shiftId: string) => Promise<void>;
  onApproveTimeOff?: (requestId: string) => Promise<void>;
  onDenyTimeOff?: (requestId: string) => Promise<void>;
}

export function StaffScheduling({ 
  schedule, 
  staff, 
  timeOffRequests,
  onCreateShift,
  onUpdateShift,
  onDeleteShift,
  onApproveTimeOff,
  onDenyTimeOff 
}: StaffSchedulingProps) {
  const shiftTypeDefaults: Record<ScheduleShiftType, { start: string; end: string; label: string }> = {
    morning: { start: '08:00', end: '16:00', label: 'Morning (08:00 - 16:00)' },
    afternoon: { start: '12:00', end: '20:00', label: 'Afternoon (12:00 - 20:00)' },
    evening: { start: '16:00', end: '23:00', label: 'Evening (16:00 - 23:00)' },
    'full-day': { start: '10:00', end: '22:00', label: 'Full Day (10:00 - 22:00)' },
  };

  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day;
    return new Date(today.setDate(diff));
  });

  const [showAddShiftDialog, setShowAddShiftDialog] = useState(false);
  const [editingShiftId, setEditingShiftId] = useState<string | null>(null);

  type ShiftFormState = {
    staffId: string;
    date: string;
    shiftType: ScheduleShiftType;
    startTime: string;
    endTime: string;
    notes: string;
  };

  const createDefaultForm = (overrides?: Partial<ShiftFormState>): ShiftFormState => {
    const monday = new Date(currentWeekStart);
    const defaultDate = monday.toISOString().split('T')[0];
    return {
      staffId: '',
      date: defaultDate,
      shiftType: 'morning',
      startTime: shiftTypeDefaults['morning'].start,
      endTime: shiftTypeDefaults['morning'].end,
      notes: '',
      ...overrides,
    };
  };

  const [shiftForm, setShiftForm] = useState<ShiftFormState>(() => createDefaultForm());
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    })
  );

  // Get week dates
  const weekDates = useMemo(() => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(currentWeekStart.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [currentWeekStart]);

  // Filter schedule for current week
  const weekSchedule = useMemo(() => {
    const startStr = weekDates[0].toISOString().split('T')[0];
    const endStr = weekDates[6].toISOString().split('T')[0];
    return schedule.filter(shift => shift.date >= startStr && shift.date <= endStr);
  }, [schedule, weekDates]);

  const timeOffByStaff = useMemo(() => {
    const map = new Map<string, TimeOffRequest[]>();
    timeOffRequests.forEach(request => {
      if (request.status === 'denied') return;
      if (!map.has(request.staffId)) {
        map.set(request.staffId, []);
      }
      map.get(request.staffId)!.push(request);
    });
    return map;
  }, [timeOffRequests]);

  // Group by staff and date
  const scheduleByStaff = useMemo(() => {
    const grouped: Record<string, Record<string, ScheduledShift[]>> = {};
    
    staff.forEach(s => {
      grouped[s.id] = {};
      weekDates.forEach(date => {
        grouped[s.id][date.toISOString().split('T')[0]] = [];
      });
    });

    weekSchedule.forEach(shift => {
      if (grouped[shift.staffId]) {
        if (!grouped[shift.staffId][shift.date]) {
          grouped[shift.staffId][shift.date] = [];
        }
        grouped[shift.staffId][shift.date].push(shift);
      }
    });

    return grouped;
  }, [weekSchedule, staff, weekDates]);

  const isShiftDuringTimeOff = (shift: ScheduledShift) => {
    const requests = timeOffByStaff.get(shift.staffId) ?? [];
    return requests.some(request => shift.date >= request.startDate && shift.date <= request.endDate);
  };

  const getConflictingRequests = (staffId: string, date: string) => {
    const requests = timeOffByStaff.get(staffId) ?? [];
    return requests.filter(request => date >= request.startDate && date <= request.endDate);
  };

  const goToPreviousWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    setCurrentWeekStart(newStart);
  };

  const goToNextWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    setCurrentWeekStart(newStart);
  };

  const goToCurrentWeek = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day;
    setCurrentWeekStart(new Date(today.setDate(diff)));
  };

  const getShiftColor = (shiftType: string) => {
    const colors: Record<string, string> = {
      'morning': 'bg-blue-100 text-blue-800 border-blue-300',
      'afternoon': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'evening': 'bg-purple-100 text-purple-800 border-purple-300',
      'full-day': 'bg-green-100 text-green-800 border-green-300',
    };
    return colors[shiftType] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const totalHoursThisWeek = useMemo(() => {
    let total = 0;
    weekSchedule.forEach(shift => {
      const [startHour, startMin] = shift.startTime.split(':').map(Number);
      const [endHour, endMin] = shift.endTime.split(':').map(Number);
      const hours = (endHour + endMin / 60) - (startHour + startMin / 60);
      total += hours;
    });
    return total;
  }, [weekSchedule]);

  const openCreateDialog = () => {
    setEditingShiftId(null);
    setShiftForm(createDefaultForm());
    setShowAddShiftDialog(true);
  };

  const openEditDialog = (shift: ScheduledShift) => {
    setEditingShiftId(shift.id);
    setShiftForm({
      staffId: shift.staffId,
      date: shift.date,
      shiftType: shift.shiftType,
      startTime: shift.startTime,
      endTime: shift.endTime,
      notes: shift.notes ?? '',
    });
    setShowAddShiftDialog(true);
  };

  const closeShiftDialog = () => {
    setShowAddShiftDialog(false);
    setEditingShiftId(null);
    setShiftForm(createDefaultForm());
  };

  const handleShiftTypeChange = (value: ScheduleShiftType) => {
    const defaults = shiftTypeDefaults[value];
    setShiftForm(prev => ({
      ...prev,
      shiftType: value,
      startTime: defaults.start,
      endTime: defaults.end,
    }));
  };

  const handleShiftSubmit = async () => {
    if (!isShiftFormValid) return;

    if (editingShiftId) {
      await onUpdateShift?.(editingShiftId, {
        staffId: shiftForm.staffId,
        date: shiftForm.date,
        shiftType: shiftForm.shiftType,
        startTime: shiftForm.startTime,
        endTime: shiftForm.endTime,
        notes: shiftForm.notes.trim() || undefined,
      });
    } else {
      await onCreateShift?.({
        staffId: shiftForm.staffId,
        date: shiftForm.date,
        shiftType: shiftForm.shiftType,
        startTime: shiftForm.startTime,
        endTime: shiftForm.endTime,
        notes: shiftForm.notes.trim() || undefined,
      });
    }

    closeShiftDialog();
  };

  const isShiftFormValid = useMemo(() => {
    if (!shiftForm.staffId || !shiftForm.date || !shiftForm.startTime || !shiftForm.endTime) {
      return false;
    }
    return shiftForm.startTime < shiftForm.endTime;
  }, [shiftForm]);

  const conflictingRequestsForForm = shiftForm.staffId
    ? getConflictingRequests(shiftForm.staffId, shiftForm.date)
    : [];

  const pendingRequests = timeOffRequests.filter(r => r.status === 'pending');

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;
      const target = (over.data?.current ?? null) as { staffId: string; date: string } | null;
      if (!target) return;

      const shiftId = String(active.id);
      const shift = schedule.find((s) => s.id === shiftId);
      if (!shift) return;

      const updates: { staffId?: string; date?: string } = {};
      if (shift.staffId !== target.staffId) {
        updates.staffId = target.staffId;
      }
      if (shift.date !== target.date) {
        updates.date = target.date;
      }

      if (Object.keys(updates).length === 0) return;

      void onUpdateShift?.(shiftId, updates);
    },
    [schedule, onUpdateShift]
  );

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Shifts This Week</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{weekSchedule.length}</div>
            <p className="text-xs text-muted-foreground">
              {totalHoursThisWeek.toFixed(1)} total hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Staff Scheduled</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {new Set(weekSchedule.map(s => s.staffId)).size}
            </div>
            <p className="text-xs text-muted-foreground">
              of {staff.filter(s => s.isActive).length} active staff
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Avg Hours/Staff</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {(totalHoursThisWeek / Math.max(new Set(weekSchedule.map(s => s.staffId)).size, 1)).toFixed(1)}h
            </div>
            <p className="text-xs text-muted-foreground">
              This week average
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pending Requests</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{pendingRequests.length}</div>
            <p className="text-xs text-muted-foreground">
              Time-off requests
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList>
          <TabsTrigger value="calendar">Weekly Calendar</TabsTrigger>
          <TabsTrigger value="list">Schedule List</TabsTrigger>
          <TabsTrigger value="requests">
            Time-Off Requests
            {pendingRequests.length > 0 && (
              <Badge variant="destructive" className="ml-2">{pendingRequests.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Weekly Schedule</CardTitle>
                  <CardDescription>
                    {weekDates[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {weekDates[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={goToCurrentWeek}>
                    Today
                  </Button>
                  <Button variant="outline" size="sm" onClick={goToNextWeek}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Dialog
                    open={showAddShiftDialog}
                    onOpenChange={(open) => (open ? setShowAddShiftDialog(true) : closeShiftDialog())}
                  >
                    <DialogTrigger asChild>
                      <Button size="sm" onClick={openCreateDialog}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Shift
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{editingShiftId ? 'Edit Shift' : 'Add New Shift'}</DialogTitle>
                        <DialogDescription>
                          {editingShiftId
                            ? 'Update the shift details below.'
                            : 'Schedule a new shift for a staff member.'}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>Staff Member</Label>
                          <Select
                            value={shiftForm.staffId}
                            onValueChange={(value) =>
                              setShiftForm(prev => ({ ...prev, staffId: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select staff" />
                            </SelectTrigger>
                            <SelectContent>
                              {staff.filter(s => s.isActive).map(s => (
                                <SelectItem key={s.id} value={s.id}>
                                  {s.name} ({s.role})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Select
                            value={shiftForm.date}
                            onValueChange={(value) =>
                              setShiftForm(prev => ({ ...prev, date: value }))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select date" />
                            </SelectTrigger>
                            <SelectContent>
                              {weekDates.map(date => (
                                <SelectItem key={date.toISOString()} value={date.toISOString().split('T')[0]}>
                                  {date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Shift Type</Label>
                          <Select
                            value={shiftForm.shiftType}
                            onValueChange={(value: ScheduleShiftType) => handleShiftTypeChange(value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select shift type" />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(shiftTypeDefaults).map(([value, meta]) => (
                                <SelectItem key={value} value={value}>
                                  {meta.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Start Time</Label>
                            <Input
                              type="time"
                              value={shiftForm.startTime}
                              onChange={(event) =>
                                setShiftForm(prev => ({ ...prev, startTime: event.target.value }))
                              }
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>End Time</Label>
                            <Input
                              type="time"
                              value={shiftForm.endTime}
                              onChange={(event) =>
                                setShiftForm(prev => ({ ...prev, endTime: event.target.value }))
                              }
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Notes</Label>
                          <Textarea
                            value={shiftForm.notes}
                            onChange={(event) =>
                              setShiftForm(prev => ({ ...prev, notes: event.target.value }))
                            }
                            placeholder="Additional details for this shift"
                          />
                        </div>
                        {conflictingRequestsForForm.length > 0 && (
                          <div className="rounded-md border border-yellow-500/60 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-700">
                            This staff member has time-off requested during this date.
                            {conflictingRequestsForForm.some(req => req.status === 'approved') && (
                              <> One or more requests are already approved.</>
                            )}
                          </div>
                        )}
                        <div className="flex justify-end gap-2 pt-2">
                          <Button variant="outline" onClick={closeShiftDialog}>
                            Cancel
                          </Button>
                          <Button 
                            onClick={handleShiftSubmit}
                            disabled={!isShiftFormValid}
                          >
                            {editingShiftId ? 'Save Changes' : 'Create Shift'}
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-32">Staff</TableHead>
                      {weekDates.map(date => (
                        <TableHead key={date.toISOString()} className="text-center min-w-32">
                          <div>
                            {date.toLocaleDateString('en-US', { weekday: 'short' })}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })}
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staff.filter(s => s.isActive).map(staffMember => (
                      <TableRow key={staffMember.id}>
                        <TableCell>
                          <div>
                            <div className="text-sm">{staffMember.name}</div>
                            <Badge variant="outline" className="text-xs mt-1">
                              {staffMember.role}
                            </Badge>
                          </div>
                        </TableCell>
                        {weekDates.map(date => {
                          const dateStr = date.toISOString().split('T')[0];
                          const shifts = scheduleByStaff[staffMember.id]?.[dateStr] || [];
                          return (
                            <ShiftDropZone
                              key={date.toISOString()}
                              staffId={staffMember.id}
                              date={dateStr}
                            >
                                {shifts.length === 0 ? (
                                  <div className="text-xs text-muted-foreground">-</div>
                                ) : (
                                  shifts.map(shift => {
                                    const conflict = isShiftDuringTimeOff(shift);
                                    const shiftColors = conflict
                                      ? 'border-red-300 bg-red-100 text-red-800'
                                      : getShiftColor(shift.shiftType);
                                    return (
                                      <DraggableShift key={shift.id} shiftId={shift.id}>
                                        <button
                                          type="button"
                                          onClick={() => openEditDialog(shift)}
                                          className={`w-full rounded border px-2 py-1 text-left text-xs transition-all hover:shadow-sm ${shiftColors}`}
                                        >
                                          <div className="font-medium capitalize">{shift.shiftType}</div>
                                          <div className="text-[11px] opacity-75">
                                            {shift.startTime} - {shift.endTime}
                                          </div>
                                          {conflict && (
                                            <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-red-700">
                                              Time Off Conflict
                                            </div>
                                          )}
                                        </button>
                                      </DraggableShift>
                                    );
                                  })
                                )}
                            </ShiftDropZone>
                          );
                        })}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Scheduled Shifts</CardTitle>
              <CardDescription>Complete list of shifts for the week</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Staff</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Shift Type</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Conflicts</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {weekSchedule
                    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
                    .map(shift => {
                      const [startHour, startMin] = shift.startTime.split(':').map(Number);
                      const [endHour, endMin] = shift.endTime.split(':').map(Number);
                      const hours = (endHour + endMin / 60) - (startHour + startMin / 60);
                      const conflicts = getConflictingRequests(shift.staffId, shift.date);
                      const hasConflict = isShiftDuringTimeOff(shift);
                      
                      return (
                        <TableRow key={shift.id}>
                          <TableCell>
                            {new Date(shift.date).toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </TableCell>
                          <TableCell>{shift.staffName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{shift.staffRole}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getShiftColor(shift.shiftType)}>
                              {shift.shiftType}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {shift.startTime} - {shift.endTime}
                          </TableCell>
                          <TableCell>{hours.toFixed(1)}h</TableCell>
                          <TableCell>
                            {hasConflict ? (
                              <div className="flex flex-col gap-1">
                                <Badge variant="destructive" className="w-fit text-[10px] uppercase">
                                  Time Off
                                </Badge>
                                {conflicts.slice(0, 2).map(conflict => (
                                  <div key={conflict.id} className="text-[11px] text-muted-foreground">
                                    {conflict.status} • {new Date(conflict.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    {conflict.startDate !== conflict.endDate && (
                                      <> - {new Date(conflict.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</>
                                    )}
                                  </div>
                                ))}
                                {conflicts.length > 2 && (
                                  <div className="text-[11px] text-muted-foreground">
                                    +{conflicts.length - 2} more
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-1"
                                onClick={() => openEditDialog(shift)}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-1 text-red-600 border-red-600 hover:bg-red-600/10"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Remove
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Remove this shift?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will remove the shift for {shift.staffName} on{' '}
                                      {new Date(shift.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => void onDeleteShift?.(shift.id)}>
                                      Remove
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Time-Off Requests</CardTitle>
              <CardDescription>Manage staff time-off requests and approvals</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Days</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timeOffRequests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        No time-off requests
                      </TableCell>
                    </TableRow>
                  ) : (
                    timeOffRequests.map(request => {
                      const start = new Date(request.startDate);
                      const end = new Date(request.endDate);
                      const days = Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1;
                      
                      return (
                        <TableRow key={request.id}>
                          <TableCell>{request.staffName}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              {days > 1 && (
                                <> - {end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{days} day{days > 1 ? 's' : ''}</TableCell>
                          <TableCell className="max-w-xs truncate">{request.reason}</TableCell>
                          <TableCell>
                            {new Date(request.requestedAt).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                request.status === 'approved' ? 'default' :
                                request.status === 'denied' ? 'destructive' :
                                'outline'
                              }
                            >
                              {request.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {request.status === 'pending' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => void onApproveTimeOff?.(request.id)}
                                >
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => void onDenyTimeOff?.(request.id)}
                                >
                                  Deny
                                </Button>
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      </div>
    </DndContext>
  );
}

type DropZoneProps = {
  staffId: string;
  date: string;
  children: React.ReactNode;
};

function ShiftDropZone({ staffId, date, children }: DropZoneProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `cell:${staffId}:${date}`,
    data: { staffId, date },
  });

  return (
    <TableCell className="text-center p-2 align-top">
      <div
        ref={setNodeRef}
        className={`space-y-1 rounded-md transition-all ${
          isOver ? 'ring-2 ring-primary ring-offset-2' : ''
        }`}
      >
        {children}
      </div>
    </TableCell>
  );
}

type DraggableShiftProps = {
  shiftId: string;
  children: React.ReactNode;
};

function DraggableShift({ shiftId, children }: DraggableShiftProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: shiftId,
  });

  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    opacity: isDragging ? 0.6 : undefined,
    cursor: 'grab',
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {children}
    </div>
  );
}
