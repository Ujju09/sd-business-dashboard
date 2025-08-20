'use client';

import { useExecutiveSummary, useOperationsLive } from '@/hooks/useBIData';
import { useFilters } from '@/contexts/FilterContext';
import { KPICard } from '@/components/ui/KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  Package,
  Truck,
  TrendingUp,
  BarChart3,
  Activity,
  CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

export function ExecutiveSummary() {
  const { filters, hasActiveFilters } = useFilters();
  const { data: executiveData, loading: executiveLoading, error: executiveError } = useExecutiveSummary(filters);
  const { data: operationsData, loading: operationsLoading, lastUpdated } = useOperationsLive(30000);

  const loading = executiveLoading || operationsLoading;
  const error = executiveError;

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-danger">
            <h3 className="text-lg font-semibold mb-2">⚠️ Data Loading Failed</h3>
            <p className="text-sm mb-2">Failed to load executive summary</p>
            <div className="bg-danger/10 border border-danger/20 rounded-lg p-3 mb-4">
              <p className="text-xs text-danger font-mono">{error}</p>
            </div>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Check your internet connection</p>
              <p>• Verify you&apos;re logged in with valid credentials</p>
              <p>• Try refreshing the page</p>
              <p className="mt-2">
                <span className="font-semibold">Debug:</span> Check browser console for detailed logs
              </p>
            </div>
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
          <h2 className="text-xl font-semibold text-foreground">Executive Summary</h2>
          <div className="flex items-center space-x-2">
            <p className="text-sm text-muted-foreground">
              {executiveData?.date_range && `Data for: ${executiveData.date_range}`}
            </p>
            {hasActiveFilters && (
              <Badge variant="info" className="text-xs">
                Filtered
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {lastUpdated && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              <span className="text-xs text-muted-foreground">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            </div>
          )}
          <Badge variant="success">
            Live
          </Badge>
        </div>
      </div>

      {/* Main KPIs */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <KPICard
            title="Total Orders"
            value={executiveData?.kpis.total_orders || 0}
            icon={Package}
            change={executiveData?.trends.orders_month_over_month ? {
              value: executiveData.trends.orders_month_over_month,
              label: "vs last month",
              type: executiveData.trends.orders_month_over_month >= 0 ? 'increase' : 'decrease'
            } : undefined}
            variant="default"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Quantity Billed"
            value={`${(executiveData?.kpis.total_quantity_billed || 0).toLocaleString()} MT`}
            icon={BarChart3}
            change={executiveData?.trends.quantity_month_over_month ? {
              value: executiveData.trends.quantity_month_over_month,
              label: "vs last month",
              type: executiveData.trends.quantity_month_over_month >= 0 ? 'increase' : 'decrease'
            } : undefined}
            variant="info"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Active Vehicles"
            value={executiveData?.kpis.active_vehicles || 0}
            icon={Truck}
            description={`${executiveData?.kpis.vehicles_with_stock || 0} carrying stock`}
            variant="warning"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Completion Rate"
            value={`${(executiveData?.kpis.completion_rate || 0).toFixed(1)}%`}
            icon={CheckCircle}
            variant={
              (executiveData?.kpis.completion_rate || 0) >= 90 
                ? 'success' 
                : (executiveData?.kpis.completion_rate || 0) >= 70 
                  ? 'warning' 
                  : 'danger'
            }
            loading={loading}
          />
        </motion.div>
      </motion.div>

      {/* Today's Operations */}
      {operationsData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Today&apos;s Operations</span>
                <Badge variant="info" className="ml-auto">
                  Live
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">
                    {operationsData.today_metrics.orders_created}
                  </div>
                  <div className="text-xs text-muted-foreground">Orders Created</div>
                </div>
                
                <div className="text-center">
                  <div className="text-2xl font-bold text-info">
                    {operationsData.today_metrics.orders_billed}
                  </div>
                  <div className="text-xs text-muted-foreground">Orders Billed</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-success">
                    {operationsData.today_metrics.mrn_completed}
                  </div>
                  <div className="text-xs text-muted-foreground">MRN Completed</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-warning">
                    {operationsData.today_metrics.vehicles_loaded}
                  </div>
                  <div className="text-xs text-muted-foreground">Vehicles Loaded</div>
                </div>

                <div className="text-center">
                  <div className="text-2xl font-bold text-accent">
                    {operationsData.today_metrics.stock_orders_created}
                  </div>
                  <div className="text-xs text-muted-foreground">Stock Orders</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Order Breakdown */}
      {executiveData && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Regular Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  {executiveData.kpis.regular_orders.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Customer orders
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Stock Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent">
                  {executiveData.kpis.stock_orders.toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Inventory movements
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Efficiency Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-6 w-6 text-success" />
                  <div className="text-2xl font-bold text-success capitalize">
                    {executiveData.trends.efficiency_trend}
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Overall performance
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}
    </div>
  );
}