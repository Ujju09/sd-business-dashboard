'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { User, Mail, Shield } from 'lucide-react';

export function UserSettings() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>User Settings</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* User Profile */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Profile Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Email</label>
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{user?.email || 'N/A'}</span>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Username</label>
                <div className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{user?.username || 'N/A'}</span>
                </div>
              </div>

              
            </div>
          </div>

          {/* Account Status */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Account Status</h3>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-success" />
              <Badge variant="success">Active</Badge>
              <span className="text-sm text-muted-foreground">Account is active and in good standing</span>
            </div>
          </div>

          {/* Actions */}
          <div className="border-t border-border pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">Account Actions</h3>
                <p className="text-sm text-muted-foreground">Manage your account security and access</p>
              </div>
              <Button 
                variant="outline" 
                onClick={handleLogout}
                className="text-danger hover:text-danger-foreground hover:bg-danger"
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}