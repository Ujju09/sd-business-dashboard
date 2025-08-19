'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Settings } from 'lucide-react';

export function DashboardPreferences() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Settings className="h-5 w-5" />
          <span>Dashboard Preferences</span>
          <Badge variant="info">Coming Soon</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground">
            Dashboard customization and preferences will be available here.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}