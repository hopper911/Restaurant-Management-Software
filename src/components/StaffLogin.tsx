import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { StaffMember } from '../types/restaurant';
import { Lock, User } from 'lucide-react';

interface StaffLoginProps {
  staff: StaffMember[];
  onLogin: (staffMember: StaffMember) => void;
}

export function StaffLogin({ staff, onLogin }: StaffLoginProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    const staffMember = staff.find(s => s.pin === pin && s.isActive);
    if (staffMember) {
      onLogin(staffMember);
    } else {
      setError('Invalid PIN or inactive account');
      setPin('');
    }
  };

  const handlePinInput = (value: string) => {
    if (value.length <= 4) {
      setPin(value);
      setError('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl">Restaurant Staff Portal</CardTitle>
          <CardDescription>
            Enter your PIN to access the system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pin">PIN Code</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="pin"
                type="password"
                placeholder="Enter 4-digit PIN"
                value={pin}
                onChange={(e) => handlePinInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="pl-10"
                maxLength={4}
              />
            </div>
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>

          <Button onClick={handleLogin} className="w-full" disabled={pin.length !== 4}>
            Sign In
          </Button>

          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-3 text-center">Quick Access (Demo)</p>
            <div className="grid grid-cols-2 gap-2">
              {staff.filter(s => s.isActive).map((s) => (
                <Button
                  key={s.id}
                  variant="outline"
                  size="sm"
                  onClick={() => onLogin(s)}
                  className="flex items-center gap-2"
                >
                  <User className="h-3 w-3" />
                  {s.name.split(' ')[0]}
                  <span className="text-xs text-muted-foreground">({s.role})</span>
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
