'use client';

import { useOperationsLive } from '@/hooks/useBIData';
import { KPICard } from '@/components/ui/KPICard';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { 
  Package, 
  FileCheck, 
  CreditCard, 
  Truck, 
  Activity,
  Clock
} from 'lucide-react';
import { motion } from 'framer-motion';

export function LiveMetrics() {
  const { data, loading, error, lastUpdated } = useOperationsLive(15000); // Refresh every 15 seconds

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-danger">
            <p className="text-sm">Failed to load live metrics</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-6">
      {/* Header with live status */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Live Operations Dashboard</h2>
          <p className="text-sm text-muted-foreground">
            Real-time operational metrics and today&apos;s performance
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {lastUpdated && (
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
            </div>
          )}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <Badge variant="success">Live</Badge>
          </div>
        </div>
      </div>

      {/* Today's Metrics */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <KPICard
            title="Orders Created"
            value={data?.today_metrics.orders_created || 0}
            icon={Package}
            variant="primary"
            description="Today's new orders"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="MRN Completed"
            value={data?.today_metrics.mrn_completed || 0}
            icon={FileCheck}
            variant="success"
            description="Material Receipt Notes"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Orders Billed"
            value={data?.today_metrics.orders_billed || 0}
            icon={CreditCard}
            variant="info"
            description="Billing completed"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Vehicles Loaded"
            value={data?.today_metrics.vehicles_loaded || 0}
            icon={Truck}
            variant="warning"
            description="Ready for dispatch"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Stock Orders"
            value={data?.today_metrics.stock_orders_created || 0}
            icon={Activity}
            variant="secondary"
            description="Inventory movements"
            loading={loading}
          />
        </motion.div>
      </motion.div>

      {/* Operations Flow Progress */}
      {data && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Operations Flow</span>
                <Badge variant="info">Today</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Progress Flow */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-2">
                        <Package className="w-8 h-8 text-primary" />
                      </div>
                      <div className="text-2xl font-bold text-primary">
                        {data.today_metrics.orders_created}
                      </div>
                      <div className="text-xs text-muted-foreground">Orders Created</div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-2">
                        <FileCheck className="w-8 h-8 text-success" />
                      </div>
                      <div className="text-2xl font-bold text-success">
                        {data.today_metrics.mrn_completed}
                      </div>
                      <div className="text-xs text-muted-foreground">MRN Completed</div>
                      <div className="text-xs text-success mt-1">
                        {data.today_metrics.orders_created > 0 
                          ? `${((data.today_metrics.mrn_completed / data.today_metrics.orders_created) * 100).toFixed(0)}%`
                          : '0%'
                        }
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-info/20 flex items-center justify-center mx-auto mb-2">
                        <CreditCard className="w-8 h-8 text-info" />
                      </div>
                      <div className="text-2xl font-bold text-info">
                        {data.today_metrics.orders_billed}
                      </div>
                      <div className="text-xs text-muted-foreground">Orders Billed</div>
                      <div className="text-xs text-info mt-1">
                        {data.today_metrics.orders_created > 0 
                          ? `${((data.today_metrics.orders_billed / data.today_metrics.orders_created) * 100).toFixed(0)}%`
                          : '0%'
                        }
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-warning/20 flex items-center justify-center mx-auto mb-2">
                        <Truck className="w-8 h-8 text-warning" />
                      </div>
                      <div className="text-2xl font-bold text-warning">
                        {data.today_metrics.vehicles_loaded}
                      </div>
                      <div className="text-xs text-muted-foreground">Vehicles Loaded</div>
                      <div className="text-xs text-warning mt-1">
                        {data.today_metrics.orders_billed > 0 
                          ? `${((data.today_metrics.vehicles_loaded / data.today_metrics.orders_billed) * 100).toFixed(0)}%`
                          : '0%'
                        }
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Order to Delivery Progress</span>
                    <span>
                      {data.today_metrics.orders_created > 0 
                        ? `${((data.today_metrics.vehicles_loaded / data.today_metrics.orders_created) * 100).toFixed(1)}% Complete`
                        : '0% Complete'
                      }
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <motion.div
                      className="h-3 rounded-full bg-gradient-to-r from-primary via-success to-warning"
                      initial={{ width: 0 }}
                      animate={{ 
                        width: data.today_metrics.orders_created > 0 
                          ? `${(data.today_metrics.vehicles_loaded / data.today_metrics.orders_created) * 100}%`
                          : '0%'
                      }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}