'use client';

import { useOperationsLive } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  AlertTriangle,
  Clock,
  Package,
  Truck,
  CheckCircle,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Alert {
  id: string;
  type: 'warning' | 'info' | 'danger';
  title: string;
  description: string;
  timestamp: Date;
  action?: string;
}

export function RecentAlerts() {
  const { data: operationsData, loading } = useOperationsLive(30000);

  // Generate alerts based on operations data
  const generateAlerts = (): Alert[] => {
    if (!operationsData) return [];

    const alerts: Alert[] = [];

    // Overdue orders alert
    if (operationsData.pending_actions.overdue_orders > 0) {
      alerts.push({
        id: 'overdue-orders',
        type: 'danger',
        title: 'Overdue Orders',
        description: `${operationsData.pending_actions.overdue_orders} orders are overdue and require immediate attention`,
        timestamp: new Date(),
        action: 'View Orders'
      });
    }

    // High pending MRN alert
    if (operationsData.pending_actions.pending_mrn > 20) {
      alerts.push({
        id: 'high-pending-mrn',
        type: 'warning',
        title: 'High Pending MRN',
        description: `${operationsData.pending_actions.pending_mrn} MRNs are pending completion`,
        timestamp: new Date(),
        action: 'Process MRN'
      });
    }

    // Pending billing alert
    if (operationsData.pending_actions.pending_billing > 15) {
      alerts.push({
        id: 'pending-billing',
        type: 'info',
        title: 'Pending Billing',
        description: `${operationsData.pending_actions.pending_billing} orders are waiting for billing`,
        timestamp: new Date(),
        action: 'View Billing'
      });
    }

    // Stock vehicles alert
    const stockVehicles = operationsData.active_vehicles.filter(
      vehicle => vehicle.status === 'carrying_stock'
    ).length;

    if (stockVehicles > 0) {
      alerts.push({
        id: 'stock-vehicles',
        type: 'info',
        title: 'Vehicles with Stock',
        description: `${stockVehicles} vehicles are currently carrying stock inventory`,
        timestamp: new Date(),
        action: 'Track Vehicles'
      });
    }

    // Add some sample success alerts
    if (operationsData.today_metrics.orders_billed > 10) {
      alerts.push({
        id: 'good-billing',
        type: 'info',
        title: 'Good Progress Today',
        description: `${operationsData.today_metrics.orders_billed} orders billed successfully today`,
        timestamp: new Date()
      });
    }

    return alerts.slice(0, 5); // Limit to 5 alerts
  };

  const alerts = generateAlerts();

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'danger':
        return AlertTriangle;
      case 'warning':
        return Clock;
      default:
        return Package;
    }
  };

  const getAlertVariant = (type: string): 'danger' | 'warning' | 'info' => {
    switch (type) {
      case 'danger':
        return 'danger';
      case 'warning':
        return 'warning';
      default:
        return 'info';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5" />
            <span>Recent Alerts</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-5 w-5" />
            <span>Recent Alerts</span>
          </div>
          {alerts.length > 0 && (
            <Badge variant="secondary">
              {alerts.length}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="popLayout">
          {alerts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8"
            >
              <CheckCircle className="h-12 w-12 text-success mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No alerts at this time
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                All systems operating normally
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, index) => {
                const AlertIcon = getAlertIcon(alert.type);
                
                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-border rounded-lg p-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <Badge 
                          variant={getAlertVariant(alert.type)}
                          className="p-1"
                        >
                          <AlertIcon className="h-3 w-3" />
                        </Badge>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-foreground">
                            {alert.title}
                          </h4>
                          <span className="text-xs text-muted-foreground">
                            {alert.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        
                        <p className="text-xs text-muted-foreground mt-1">
                          {alert.description}
                        </p>
                        
                        {alert.action && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2 h-7 text-xs"
                          >
                            {alert.action}
                          </Button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>

        {alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 pt-3 border-t border-border"
          >
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs"
            >
              View All Alerts
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}