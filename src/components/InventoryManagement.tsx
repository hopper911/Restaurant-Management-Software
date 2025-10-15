import { useMemo, useState } from 'react';
import { InventoryItem, MenuItem } from '../types/restaurant';
import { CreateInventoryPayload, UpdateInventoryPayload } from '../lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { AlertTriangle, Package, TrendingDown, DollarSign, Pencil, Trash2, Plus } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Checkbox } from './ui/checkbox';
import { ScrollArea } from './ui/scroll-area';

interface InventoryManagementProps {
  inventory: InventoryItem[];
  menuItems: MenuItem[];
  onAddItem: (item: CreateInventoryPayload) => Promise<void>;
  onUpdateItem: (itemId: string, updates: UpdateInventoryPayload) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

type InventoryFormState = {
  name: string;
  category: string;
  currentStock: string;
  unit: string;
  reorderLevel: string;
  supplier: string;
  costPerUnit: string;
  lastRestocked: string;
  menuItemIds: string[];
};

const createEmptyFormState = (): InventoryFormState => ({
  name: '',
  category: '',
  currentStock: '',
  unit: '',
  reorderLevel: '',
  supplier: '',
  costPerUnit: '',
  lastRestocked: new Date().toISOString().split('T')[0],
  menuItemIds: [],
});

export function InventoryManagement({ inventory, menuItems, onAddItem, onUpdateItem, onDeleteItem }: InventoryManagementProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formState, setFormState] = useState<InventoryFormState>(createEmptyFormState());

  const menuItemsById = useMemo(() => {
    const map = new Map<string, MenuItem>();
    menuItems.forEach(item => map.set(item.id, item));
    return map;
  }, [menuItems]);

  const menuItemsByCategory = useMemo(() => {
    const grouped: Record<string, MenuItem[]> = {};
    menuItems.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });
    return grouped;
  }, [menuItems]);

  const lowStockItems = useMemo(() => (
    menuItems.filter(
      item =>
        item.stockCount !== undefined &&
        item.lowStockThreshold !== undefined &&
        item.stockCount < item.lowStockThreshold
    )
  ), [menuItems]);

  const outOfStockItems = menuItems.filter(item => !item.available);

  const totalInventoryValue = useMemo(() => (
    inventory.reduce(
      (sum, item) => sum + (item.currentStock * item.costPerUnit),
      0
    )
  ), [inventory]);

  const getStockStatus = (current: number, reorder: number) => {
    const percentage = (current / (reorder * 2)) * 100;
    if (percentage <= 50) return { color: 'text-red-500', label: 'Critical' };
    if (percentage <= 75) return { color: 'text-yellow-500', label: 'Low' };
    return { color: 'text-green-500', label: 'Good' };
  };

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormState(createEmptyFormState());
    setIsFormOpen(true);
  };

  const openEditDialog = (item: InventoryItem) => {
    setEditingItem(item);
    setFormState({
      name: item.name,
      category: item.category,
      currentStock: item.currentStock.toString(),
      unit: item.unit,
      reorderLevel: item.reorderLevel.toString(),
      supplier: item.supplier || '',
      costPerUnit: item.costPerUnit.toString(),
      lastRestocked: item.lastRestocked
        ? new Date(item.lastRestocked).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      menuItemIds: item.menuItemIds ?? [],
    });
    setIsFormOpen(true);
  };

  const closeDialog = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    setFormState(createEmptyFormState());
  };

  const handleInputChange = (field: keyof InventoryFormState, value: string) => {
    setFormState(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleMenuItemLink = (menuItemId: string, checked: boolean) => {
    setFormState(prev => {
      const exists = prev.menuItemIds.includes(menuItemId);
      if (checked && !exists) {
        return { ...prev, menuItemIds: [...prev.menuItemIds, menuItemId] };
      }
      if (!checked && exists) {
        return { ...prev, menuItemIds: prev.menuItemIds.filter(id => id !== menuItemId) };
      }
      return prev;
    });
  };

  const isFormValid = () => {
    if (
      !formState.name.trim() ||
      !formState.category.trim() ||
      !formState.unit.trim() ||
      !formState.lastRestocked
    ) {
      return false;
    }

    const currentStock = Number(formState.currentStock);
    const reorderLevel = Number(formState.reorderLevel);
    const costPerUnit = Number(formState.costPerUnit);

    return (
      Number.isFinite(currentStock) &&
      Number.isFinite(reorderLevel) &&
      Number.isFinite(costPerUnit)
    );
  };

  const handleSubmit = async () => {
    if (!isFormValid()) return;

    const payload: CreateInventoryPayload = {
      name: formState.name.trim(),
      category: formState.category.trim(),
      currentStock: Number(formState.currentStock),
      unit: formState.unit.trim(),
      reorderLevel: Number(formState.reorderLevel),
      supplier: formState.supplier.trim() || undefined,
      costPerUnit: Number(formState.costPerUnit),
      lastRestocked: new Date(formState.lastRestocked).toISOString(),
      menuItemIds: formState.menuItemIds,
    };

    try {
      if (editingItem) {
        const updatePayload: UpdateInventoryPayload = { ...payload };
        await onUpdateItem(editingItem.id, updatePayload);
      } else {
        await onAddItem(payload);
      }

      closeDialog();
    } catch {
      // parent handles error feedback
    }
  };

  const handleDelete = async (item: InventoryItem) => {
    try {
      await onDeleteItem(item.id);
    } catch {
      // parent handles error feedback
    }
  };

  const handlePrefillFromMenuItem = (menuItem: MenuItem) => {
    setEditingItem(null);
    setFormState({
      name: menuItem.name,
      category: menuItem.category,
      currentStock: menuItem.stockCount !== undefined ? menuItem.stockCount.toString() : '',
      unit: '',
      reorderLevel: menuItem.lowStockThreshold !== undefined ? menuItem.lowStockThreshold.toString() : '',
      supplier: '',
      costPerUnit: menuItem.cost !== undefined ? menuItem.cost.toString() : '',
      lastRestocked: new Date().toISOString().split('T')[0],
      menuItemIds: [menuItem.id],
    });
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Inventory Management</h2>
          <p className="text-sm text-muted-foreground">
            Track stock levels, suppliers, and restocking activity
          </p>
        </div>
        <Button onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Inventory Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{inventory.length}</div>
            <p className="text-xs text-muted-foreground">
              Total tracked items
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{lowStockItems.length}</div>
            <p className="text-xs text-muted-foreground">
              Items need reordering
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Out of Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{outOfStockItems.length}</div>
            <p className="text-xs text-muted-foreground">
              Unavailable menu items
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Inventory Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${totalInventoryValue.toFixed(0)}</div>
            <p className="text-xs text-muted-foreground">
              Current stock value
            </p>
          </CardContent>
        </Card>
      </div>

      {lowStockItems.length > 0 && (
        <Card className="border-yellow-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Low Stock Alerts
            </CardTitle>
            <CardDescription>These menu items are running low on stock</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p>{item.name}</p>
                      <Badge variant="outline" className="border-yellow-500 text-yellow-500">
                        {item.stockCount} left
                      </Badge>
                    </div>
                    <div className="mt-2 w-full max-w-xs">
                      <Progress 
                        value={(item.stockCount! / (item.lowStockThreshold! * 2)) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                  <Button size="sm" onClick={() => handlePrefillFromMenuItem(item)}>
                    Reorder
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Inventory Details</CardTitle>
          <CardDescription>Current stock levels and supplier information</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Reorder Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Cost/Unit</TableHead>
                <TableHead>Total Value</TableHead>
                <TableHead>Linked Menu Items</TableHead>
                <TableHead>Last Restocked</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => {
                const status = getStockStatus(item.currentStock, item.reorderLevel);
                const linkedMenuNames = (item.menuItemIds ?? [])
                  .map(id => menuItemsById.get(id)?.name)
                  .filter(Boolean) as string[];
                return (
                  <TableRow key={item.id}>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      {item.currentStock} {item.unit}
                    </TableCell>
                    <TableCell>
                      {item.reorderLevel} {item.unit}
                    </TableCell>
                    <TableCell>
                      <span className={status.color}>{status.label}</span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {item.supplier}
                    </TableCell>
                    <TableCell>${item.costPerUnit.toFixed(2)}</TableCell>
                    <TableCell>
                      ${(item.currentStock * item.costPerUnit).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {linkedMenuNames.length > 0 ? linkedMenuNames.join(', ') : '—'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {item.lastRestocked
                        ? new Date(item.lastRestocked).toLocaleDateString()
                        : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(item)}
                          className="gap-2"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2 text-red-600 border-red-600 hover:bg-red-600/10">
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remove inventory item?</AlertDialogTitle>
                              <AlertDialogDescription>
                                {item.name} will be removed from the inventory list. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(item)}>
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

      <Dialog open={isFormOpen} onOpenChange={(open) => (open ? setIsFormOpen(true) : closeDialog())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}</DialogTitle>
            <DialogDescription>
              {editingItem
                ? 'Update the details below to keep stock information accurate.'
                : 'Provide details for the new inventory item to begin tracking it.'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="inventory-name">Item Name</Label>
              <Input
                id="inventory-name"
                value={formState.name}
                onChange={(event) => handleInputChange('name', event.target.value)}
                placeholder="Mozzarella Cheese"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="inventory-category">Category</Label>
              <Input
                id="inventory-category"
                value={formState.category}
                onChange={(event) => handleInputChange('category', event.target.value)}
                placeholder="Dairy"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="inventory-stock">Current Stock</Label>
                <Input
                  id="inventory-stock"
                  type="number"
                  min={0}
                  value={formState.currentStock}
                  onChange={(event) => handleInputChange('currentStock', event.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="inventory-unit">Unit</Label>
                <Input
                  id="inventory-unit"
                  value={formState.unit}
                  onChange={(event) => handleInputChange('unit', event.target.value)}
                  placeholder="lbs"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="inventory-reorder">Reorder Level</Label>
                <Input
                  id="inventory-reorder"
                  type="number"
                  min={0}
                  value={formState.reorderLevel}
                  onChange={(event) => handleInputChange('reorderLevel', event.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="inventory-supplier">Supplier</Label>
                <Input
                  id="inventory-supplier"
                  value={formState.supplier}
                  onChange={(event) => handleInputChange('supplier', event.target.value)}
                  placeholder="Dairy Delights"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="inventory-cost">Cost Per Unit ($)</Label>
                <Input
                  id="inventory-cost"
                  type="number"
                  min={0}
                  step="0.01"
                  value={formState.costPerUnit}
                  onChange={(event) => handleInputChange('costPerUnit', event.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="inventory-last-restocked">Last Restocked</Label>
              <Input
                id="inventory-last-restocked"
                type="date"
                value={formState.lastRestocked}
                onChange={(event) => handleInputChange('lastRestocked', event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label>Linked Menu Items</Label>
              <ScrollArea className="h-48 rounded-md border">
                <div className="p-3 space-y-4">
                  {Object.entries(menuItemsByCategory).map(([category, items]) => (
                    <div key={category} className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground uppercase">
                        {category}
                      </p>
                      <div className="grid gap-2">
                        {items.map(menuItem => (
                          <label key={menuItem.id} className="flex items-start gap-2 text-sm">
                            <Checkbox
                              checked={formState.menuItemIds.includes(menuItem.id)}
                              onCheckedChange={(checked) => toggleMenuItemLink(menuItem.id, checked === true)}
                            />
                            <div className="space-y-1">
                              <p className="font-medium leading-none">{menuItem.name}</p>
                              <p className="text-xs text-muted-foreground">
                                Stock: {menuItem.stockCount ?? '—'} • Availability: {menuItem.available ? 'Available' : 'Unavailable'}
                              </p>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!isFormValid()}>
              {editingItem ? 'Save Changes' : 'Add Item'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
