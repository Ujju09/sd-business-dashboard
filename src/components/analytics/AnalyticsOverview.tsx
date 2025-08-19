'use client';

import { useDashboardOverview } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { KPICard } from '@/components/ui/KPICard';
import { BarChart3, TrendingUp, AlertCircle, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export function AnalyticsOverview() {
  const { executiveSummary, stockAnalytics, operationsLive, loading, error } = useDashboardOverview();

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-danger">
            <AlertCircle className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm">Failed to load analytics data</p>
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Analytics Overview</h2>
          <p className="text-sm text-muted-foreground">
            Comprehensive performance analysis and key insights
          </p>
        </div>
        <Badge variant="info">Real-time Data</Badge>
      </div>

      {/* Key Performance Indicators */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <KPICard
            title="Order Processing Rate"
            value={`${executiveSummary?.kpis.completion_rate?.toFixed(1) || 0}%`}
            icon={BarChart3}
            variant={
              (executiveSummary?.kpis.completion_rate || 0) >= 90 
                ? 'success' 
                : (executiveSummary?.kpis.completion_rate || 0) >= 70 
                  ? 'warning' 
                  : 'danger'
            }
            description="Order completion efficiency"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Stock Utilization"
            value={`${stockAnalytics?.stock_summary.vehicles_carrying_stock || 0} / ${executiveSummary?.kpis.active_vehicles || 0}`}
            icon={TrendingUp}
            variant="info"
            description="Vehicles with stock"
            loading={loading}
          />
        </motion.div>

      </motion.div>

      {/* Analytics Summary Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {/* Order Analytics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Order Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Orders</span>
                <span className="font-medium">{executiveSummary?.kpis.total_orders?.toLocaleString() || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Regular Orders</span>
                <span className="font-medium text-primary">{executiveSummary?.kpis.regular_orders?.toLocaleString() || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Stock Orders</span>
                <span className="font-medium text-accent">{executiveSummary?.kpis.stock_orders?.toLocaleString() || 0}</span>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Order Mix</span>
                  <span className="text-xs text-muted-foreground">
                    {executiveSummary?.kpis.total_orders ? 
                      `${((executiveSummary.kpis.regular_orders / executiveSummary.kpis.total_orders) * 100).toFixed(0)}% Regular` 
                      : '0% Regular'
                    }
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stock Analytics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Stock Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Stock Quantity</span>
                <span className="font-medium">{stockAnalytics?.stock_summary.total_stock_quantity?.toLocaleString() || 0} MT</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Stock Orders</span>
                <span className="font-medium text-success">{stockAnalytics?.stock_summary.total_stock_orders?.toLocaleString() || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Avg per Vehicle</span>
                <span className="font-medium text-info">{stockAnalytics?.stock_summary.average_stock_per_vehicle?.toFixed(1) || 0} MT</span>
              </div>
              <div className="pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Utilization</span>
                  <span className="text-xs text-muted-foreground">
                    {executiveSummary?.kpis.active_vehicles ? 
                      `${(((stockAnalytics?.stock_summary.vehicles_carrying_stock || 0) / executiveSummary.kpis.active_vehicles) * 100).toFixed(0)}% of Fleet` 
                      : '0% of Fleet'
                    }
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Operations Analytics */}
        
      </motion.div>
    </div>
  );
}