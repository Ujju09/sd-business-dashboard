'use client';

import { useOperationsLive } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { 
  FileCheck, 
  CreditCard, 
  AlertCircle, 
  Clock,
  ArrowRight,
  CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function PendingActions() {
  const { data, loading, error } = useOperationsLive(30000);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3"></div>
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-danger">
            <p className="text-sm">Failed to load pending actions</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const actions = [
    {
      id: 'pending-mrn',
      title: 'Pending MRN',
      count: data.pending_actions.pending_mrn,
      icon: FileCheck,
      description: 'Material Receipt Notes awaiting completion',
      priority: data.pending_actions.pending_mrn > 20 ? 'high' : data.pending_actions.pending_mrn > 10 ? 'medium' : 'low',
      action: 'Process MRN',
    },
    {
      id: 'pending-billing',
      title: 'Pending Billing',
      count: data.pending_actions.pending_billing,
      icon: CreditCard,
      description: 'Orders ready for billing process',
      priority: data.pending_actions.pending_billing > 15 ? 'high' : data.pending_actions.pending_billing > 8 ? 'medium' : 'low',
      action: 'Process Billing',
    },
    {
      id: 'overdue-orders',
      title: 'Overdue Orders',
      count: data.pending_actions.overdue_orders,
      icon: AlertCircle,
      description: 'Orders past their expected completion date',
      priority: data.pending_actions.overdue_orders > 0 ? 'high' : 'low',
      action: 'Review Orders',
    },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'danger';
      case 'medium':
        return 'warning';
      default:
        return 'success';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return AlertCircle;
      case 'medium':
        return Clock;
      default:
        return CheckCircle;
    }
  };

  const totalPending = actions.reduce((sum, action) => sum + action.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5" />
            <span>Pending Actions</span>
          </div>
          <Badge variant={totalPending > 30 ? 'danger' : totalPending > 15 ? 'warning' : 'success'}>
            {totalPending} Total
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="popLayout">
          {totalPending === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8"
            >
              <CheckCircle className="h-12 w-12 text-success mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No pending actions at this time
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                All operations are up to date
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {actions
                .filter(action => action.count > 0)
                .map((action, index) => {
                  const ActionIcon = action.icon;
                  const PriorityIcon = getPriorityIcon(action.priority);
                  const priorityColor = getPriorityColor(action.priority);
                  
                  return (
                    <motion.div
                      key={action.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.1 }}
                      className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center">
                              <ActionIcon className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <div className={`absolute -top-1 -right-1 w-4 h-4 bg-${priorityColor} rounded-full flex items-center justify-center`}>
                              <PriorityIcon className="w-2.5 h-2.5 text-white" />
                            </div>
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <h4 className="font-medium text-foreground">
                                {action.title}
                              </h4>
                              <Badge variant={priorityColor as 'danger' | 'warning' | 'success'}>
                                {action.count}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {action.description}
                            </p>
                          </div>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 text-xs whitespace-nowrap"
                        >
                          {action.action}
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      </div>

                      {/* Progress indicator for high priority items */}
                      {action.priority === 'high' && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                            <span>Priority Level</span>
                            <span className="text-danger font-medium">High</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-1.5">
                            <motion.div
                              className="h-1.5 rounded-full bg-danger"
                              initial={{ width: 0 }}
                              animate={{ width: '100%' }}
                              transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                            />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
            </div>
          )}
        </AnimatePresence>

        {/* Quick Action Summary */}
        {totalPending > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 pt-4 border-t border-border"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                Priority Actions Required
              </div>
              <Button size="sm" className="h-8">
                View All Actions
              </Button>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}