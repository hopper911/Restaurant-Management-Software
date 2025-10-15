import { MenuItem, MenuCategory } from '../types/restaurant';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface MenuManagementProps {
  menuItems: MenuItem[];
  onToggleAvailability: (itemId: string) => void | Promise<void>;
}

export function MenuManagement({ menuItems, onToggleAvailability }: MenuManagementProps) {
  const categories: MenuCategory[] = ['appetizers', 'mains', 'sides', 'desserts', 'beverages'];

  const getItemsByCategory = (category: MenuCategory) => {
    return menuItems.filter(item => item.category === category);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2>Menu Management</h2>
        <Button variant="outline">Add New Item</Button>
      </div>

      <Tabs defaultValue="appetizers" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="appetizers">Appetizers</TabsTrigger>
          <TabsTrigger value="mains">Mains</TabsTrigger>
          <TabsTrigger value="sides">Sides</TabsTrigger>
          <TabsTrigger value="desserts">Desserts</TabsTrigger>
          <TabsTrigger value="beverages">Beverages</TabsTrigger>
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getItemsByCategory(category).map((item) => (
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
                          ~{item.prepTime} min prep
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
                      <Button variant="outline" size="sm" className="flex-1">
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        Remove
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
