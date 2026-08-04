import { useState } from 'react';
import { MenuItem, MenuCategory } from '../types/restaurant';
import { CreateMenuItemPayload, UpdateMenuItemPayload } from '../lib/api';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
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
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Plus, Pencil, Trash2 } from 'lucide-react';

interface MenuManagementProps {
  menuItems: MenuItem[];
  onToggleAvailability: (itemId: string) => void | Promise<void>;
  onAddItem: (item: CreateMenuItemPayload) => Promise<void>;
  onUpdateItem: (itemId: string, updates: UpdateMenuItemPayload) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

type MenuFormState = {
  name: string;
  category: MenuCategory;
  price: string;
  description: string;
  prepTime: string;
  cost: string;
  available: boolean;
};

const categories: MenuCategory[] = ['appetizers', 'mains', 'sides', 'desserts', 'beverages'];

const emptyForm = (): MenuFormState => ({
  name: '',
  category: 'mains',
  price: '',
  description: '',
  prepTime: '10',
  cost: '',
  available: true,
});

export function MenuManagement({
  menuItems,
  onToggleAvailability,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: MenuManagementProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formState, setFormState] = useState<MenuFormState>(emptyForm());
  const [isSaving, setIsSaving] = useState(false);

  const getItemsByCategory = (category: MenuCategory) =>
    menuItems.filter((item) => item.category === category);

  const openCreateDialog = () => {
    setEditingItem(null);
    setFormState(emptyForm());
    setIsFormOpen(true);
  };

  const openEditDialog = (item: MenuItem) => {
    setEditingItem(item);
    setFormState({
      name: item.name,
      category: item.category,
      price: item.price.toString(),
      description: item.description ?? '',
      prepTime: (item.prepTime ?? 10).toString(),
      cost: item.cost !== undefined ? item.cost.toString() : '',
      available: item.available,
    });
    setIsFormOpen(true);
  };

  const closeDialog = () => {
    setIsFormOpen(false);
    setEditingItem(null);
    setFormState(emptyForm());
  };

  const handleSubmit = async () => {
    const price = Number(formState.price);
    const prepTime = Number(formState.prepTime);
    const cost = formState.cost === '' ? undefined : Number(formState.cost);

    if (!formState.name.trim() || Number.isNaN(price) || price < 0) {
      return;
    }

    setIsSaving(true);
    try {
      const payload: CreateMenuItemPayload = {
        name: formState.name.trim(),
        category: formState.category,
        price,
        description: formState.description.trim() || undefined,
        available: formState.available,
        prepTime: Number.isNaN(prepTime) ? undefined : prepTime,
        cost,
      };

      if (editingItem) {
        await onUpdateItem(editingItem.id, payload);
      } else {
        await onAddItem(payload);
      }
      closeDialog();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2>Menu Management</h2>
        <Button variant="outline" onClick={openCreateDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add New Item
        </Button>
      </div>

      <Tabs defaultValue="appetizers" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="appetizers">Appetizers</TabsTrigger>
          <TabsTrigger value="mains">Mains</TabsTrigger>
          <TabsTrigger value="sides">Sides</TabsTrigger>
          <TabsTrigger value="desserts">Desserts</TabsTrigger>
          <TabsTrigger value="beverages">Beverages</TabsTrigger>
        </TabsList>

        {categories.map((category) => {
          const items = getItemsByCategory(category);
          return (
            <TabsContent key={category} value={category} className="space-y-4">
              {items.length === 0 ? (
                <Card className="p-8 text-center text-sm text-muted-foreground">
                  No {category} on the menu yet. Add one to get started.
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => (
                    <Card key={item.id} className="p-6">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p>{item.name}</p>
                              {!item.available && (
                                <Badge variant="secondary" className="text-xs">
                                  Unavailable
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t pt-3">
                          <div>
                            <p>${item.price.toFixed(2)}</p>
                            <p className="text-xs text-muted-foreground">
                              ~{item.prepTime ?? 0} min prep
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                              {item.available ? 'Available' : 'Unavailable'}
                            </span>
                            <Switch
                              checked={item.available}
                              onCheckedChange={() => onToggleAvailability(item.id)}
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => openEditDialog(item)}
                          >
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="flex-1">
                                <Trash2 className="h-3.5 w-3.5 mr-1" />
                                Remove
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remove {item.name}?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This permanently deletes the menu item. Existing orders keep the
                                  historical item name.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => void onDeleteItem(item.id)}>
                                  Remove
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      <Dialog open={isFormOpen} onOpenChange={(open) => (!open ? closeDialog() : setIsFormOpen(open))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</DialogTitle>
            <DialogDescription>
              {editingItem
                ? 'Update this item’s details and availability.'
                : 'Create a new item staff can add to takeout orders.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="menu-name">Name</Label>
              <Input
                id="menu-name"
                value={formState.name}
                onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g. Grilled Salmon"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={formState.category}
                  onValueChange={(value: MenuCategory) =>
                    setFormState((prev) => ({ ...prev, category: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="menu-price">Price</Label>
                <Input
                  id="menu-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formState.price}
                  onChange={(e) => setFormState((prev) => ({ ...prev, price: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="menu-description">Description</Label>
              <Textarea
                id="menu-description"
                value={formState.description}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Short description shown to staff"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="menu-prep">Prep time (min)</Label>
                <Input
                  id="menu-prep"
                  type="number"
                  min="0"
                  value={formState.prepTime}
                  onChange={(e) => setFormState((prev) => ({ ...prev, prepTime: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="menu-cost">Food cost (optional)</Label>
                <Input
                  id="menu-cost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formState.cost}
                  onChange={(e) => setFormState((prev) => ({ ...prev, cost: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-md border px-3 py-2">
              <Label htmlFor="menu-available">Available for orders</Label>
              <Switch
                id="menu-available"
                checked={formState.available}
                onCheckedChange={(checked) =>
                  setFormState((prev) => ({ ...prev, available: checked }))
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog} disabled={isSaving}>
              Cancel
            </Button>
            <Button onClick={() => void handleSubmit()} disabled={isSaving || !formState.name.trim()}>
              {editingItem ? 'Save Changes' : 'Add Item'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
