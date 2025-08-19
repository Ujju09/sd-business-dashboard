'use client';

import { useStockAnalytics } from '@/hooks/useBIData';
import { KPICard } from '@/components/ui/KPICard';
import { Badge } from '@/components/ui/Badge';
import { Package, Truck, Building2, TrendingUp, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

export function StockOverview() {
  const { data, loading, error } = useStockAnalytics();

  if (error) {
    return (
      <div className="text-center text-danger p-6">
        <p className="text-sm">Failed to load stock overview</p>
        <p className="text-xs text-muted-foreground mt-1">{error}</p>
      </div>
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
          <h2 className="text-xl font-semibold text-foreground">Stock Analytics Overview</h2>
          <p className="text-sm text-muted-foreground">
            Real-time inventory tracking and distribution metrics
          </p>
        </div>
        <Badge variant="success">
          Live Data
        </Badge>
      </div>

      {/* Main Stock KPIs */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <KPICard
            title="Total Stock Orders"
            value={data?.stock_summary.total_stock_orders || 0}
            icon={Package}
            variant="primary"
            description="Anonymous dealer orders"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Stock Quantity"
            value={`${(data?.stock_summary.total_stock_quantity || 0).toLocaleString()} MT`}
            icon={BarChart3}
            variant="success"
            description="Total stock volume"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Vehicles with Stock"
            value={data?.stock_summary.vehicles_carrying_stock || 0}
            icon={Truck}
            variant="warning"
            description="Currently carrying inventory"
            loading={loading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <KPICard
            title="Avg Stock per Vehicle"
            value={`${(data?.stock_summary.average_stock_per_vehicle || 0).toFixed(1)} MT`}
            icon={TrendingUp}
            variant="info"
            description="Average load capacity"
            loading={loading}
          />
        </motion.div>
      </motion.div>

      {/* Stock by Depot Summary */}
      {data && data.stock_by_depot.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {data.stock_by_depot.slice(0, 3).map((depot, index) => (
            <div
              key={depot.depot_id}
              className="bg-muted/50 rounded-lg p-4 hover:bg-muted transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-foreground truncate">
                    {depot.depot_name}
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {depot.stock_orders} orders • {depot.vehicles_count} vehicles
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-primary">
                    {depot.stock_quantity.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {depot.percentage_of_total.toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}