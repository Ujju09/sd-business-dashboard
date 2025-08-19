'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  BarChart3,
  Package,
  TrendingUp,
  Activity,
  Building2,
  Download,
  Filter,
  RefreshCw
} from 'lucide-react';
import { motion } from 'framer-motion';

const actions = [
  {
    title: 'View Analytics',
    description: 'Detailed trend analysis and comparative reports',
    icon: BarChart3,
    href: '/dashboard/analytics',
    color: 'bg-primary text-primary-foreground'
  },
  {
    title: 'Stock Management',
    description: 'Real-time stock tracking and distribution',
    icon: Package,
    href: '/dashboard/stock',
    color: 'bg-success text-success-foreground'
  },
  {
    title: 'Monthly Trends',
    description: 'Month-on-month analysis and forecasting',
    icon: TrendingUp,
    href: '/dashboard/trends',
    color: 'bg-info text-info-foreground'
  },
  {
    title: 'Operations Monitor',
    description: 'Live operational metrics and monitoring',
    icon: Activity,
    href: '/dashboard/operations',
    color: 'bg-warning text-warning-foreground'
  },
  {
    title: 'Depot Analysis',
    description: 'Individual depot performance comparison',
    icon: Building2,
    href: '/dashboard/depots',
    color: 'bg-accent text-accent-foreground'
  }
];

const utilities = [
  {
    title: 'Export Reports',
    description: 'Download PDF/Excel reports',
    icon: Download,
    action: 'export'
  },
  {
    title: 'Advanced Filters',
    description: 'Configure custom filters',
    icon: Filter,
    action: 'filters'
  },
  {
    title: 'Refresh Data',
    description: 'Update all dashboard data',
    icon: RefreshCw,
    action: 'refresh'
  }
];

export function QuickActions() {
  const handleUtilityAction = (action: string) => {
    switch (action) {
      case 'export':
        // TODO: Implement export functionality
        console.log('Export reports');
        break;
      case 'filters':
        // TODO: Open advanced filters modal
        console.log('Open filters');
        break;
      case 'refresh':
        // TODO: Refresh all data
        window.location.reload();
        break;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Quick Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {actions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link href={action.href}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer group">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-lg ${action.color} group-hover:scale-110 transition-transform`}>
                          <action.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                            {action.title}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-1">
                            {action.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {utilities.map((utility, index) => (
              <motion.div
                key={utility.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <Button
                  variant="outline"
                  className="w-full h-auto p-4 flex-col space-y-2 hover:bg-muted"
                  onClick={() => handleUtilityAction(utility.action)}
                >
                  <utility.icon className="h-6 w-6" />
                  <div className="text-center">
                    <div className="font-medium text-sm">{utility.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {utility.description}
                    </div>
                  </div>
                </Button>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}