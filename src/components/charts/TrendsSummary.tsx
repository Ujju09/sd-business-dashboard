'use client';

import { useMonthlyTrends } from '@/hooks/useBIData';
import { KPICard } from '@/components/ui/KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { TrendingUp, BarChart3, Package, Calendar, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export function TrendsSummary() {
  const { data, loading, error } = useMonthlyTrends({
    months_back: 12,
    include_stock: true
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <KPICard 
            key={i}
            title="Loading..."
            value="--"
            loading={true}
          />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-danger">
            <p className="text-sm">Failed to load trends summary</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate summary statistics
  const calculateGrowthRate = (trends: Array<Record<string, unknown>>, key: string) => {
    if (trends.length < 2) return 0;
    const current = Number(trends[trends.length - 1]?.[key]) || 0;
    const previous = Number(trends[trends.length - 2]?.[key]) || 0;
    if (previous === 0) return 0;
    return Math.round(((current - previous) / previous * 100) * 100) / 100;
  };

  const totalQuantityGrowth = calculateGrowthRate(data.quantity_billed_trends as unknown as Array<Record<string, unknown>>, 'total_quantity');
  const totalOrdersGrowth = calculateGrowthRate(data.order_trends as unknown as Array<Record<string, unknown>>, 'total_orders');

  // Get latest month data
  const latestQuantity = data.quantity_billed_trends[data.quantity_billed_trends.length - 1];
  const latestOrders = data.order_trends[data.order_trends.length - 1];

  // Calculate average efficiency
  const avgEfficiency = data.depot_performance.reduce((acc, depot) => {
    const latestData = depot.monthly_data[depot.monthly_data.length - 1];
    return acc + (latestData?.efficiency_score || 0);
  }, 0) / data.depot_performance.length;

  // Count active depots
  const activeDepots = data.depot_performance.length;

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
          <h2 className="text-xl font-semibold text-foreground">Trends Summary</h2>
          <p className="text-sm text-muted-foreground">
            12-month performance overview and growth metrics
          </p>
        </div>
        <Badge variant="info">
          {data.quantity_billed_trends.length} Months
        </Badge>
      </div>

      {/* KPI Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <KPICard
            title="Monthly Quantity"
            value={`${latestQuantity?.total_quantity?.toLocaleString() || 0} MT`}
            change={totalQuantityGrowth !== 0 ? {
              value: Math.round(Math.abs(totalQuantityGrowth) * 100) / 100,
              label: "vs last month",
              type: totalQuantityGrowth >= 0 ? 'increase' : 'decrease'
            } : undefined}
            icon={BarChart3}
            variant="default"
            description="Current month quantity billed"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Monthly Orders"
            value={latestOrders?.total_orders?.toLocaleString() || 0}
            change={totalOrdersGrowth !== 0 ? {
              value: Math.round(Math.abs(totalOrdersGrowth) * 100) / 100,
              label: "vs last month",
              type: totalOrdersGrowth >= 0 ? 'increase' : 'decrease'
            } : undefined}
            icon={Package}
            variant="success"
            description="Total orders processed this month"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Average Efficiency"
            value={`${avgEfficiency.toFixed(1)}%`}
            icon={TrendingUp}
            variant={avgEfficiency >= 90 ? 'success' : avgEfficiency >= 70 ? 'warning' : 'danger'}
            description="Average depot efficiency score"
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Active Depots"
            value={activeDepots}
            icon={Activity}
            variant="info"
            description="Depots with active operations"
          />
        </motion.div>
      </motion.div>

      {/* Detailed Breakdown */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Order Type Breakdown</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {latestOrders?.regular_orders?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-muted-foreground mt-1">Regular Orders</div>
                <div className="text-xs text-muted-foreground">
                  {latestOrders ? ((latestOrders.regular_orders / latestOrders.total_orders) * 100).toFixed(1) : 0}% of total
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold text-accent">
                  {latestOrders?.stock_orders?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-muted-foreground mt-1">Stock Orders</div>
                <div className="text-xs text-muted-foreground">
                  {latestOrders ? ((latestOrders.stock_orders / latestOrders.total_orders) * 100).toFixed(1) : 0}% of total
                </div>
              </div>

              <div className="text-center">
                <div className="text-3xl font-bold text-info">
                  {latestOrders?.total_orders?.toLocaleString() || 0}
                </div>
                <div className="text-sm text-muted-foreground mt-1">Total Orders</div>
                <div className="text-xs text-muted-foreground">
                  This month
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}