'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { BarChart3 } from 'lucide-react';

export function PerformanceComparison() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <BarChart3 className="h-5 w-5" />
          <span>Performance Comparison</span>
          <Badge variant="info">Coming Soon</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground">
            Advanced performance comparison charts will be available here.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}