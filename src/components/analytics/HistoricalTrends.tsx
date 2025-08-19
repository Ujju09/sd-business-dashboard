'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TrendingUp } from 'lucide-react';

export function HistoricalTrends() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="h-5 w-5" />
          <span>Historical Trends</span>
          <Badge variant="info">Coming Soon</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground">
            Historical trend analysis and forecasting will be available here.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}