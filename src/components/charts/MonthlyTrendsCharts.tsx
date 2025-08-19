'use client';

import { useMonthlyTrends } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { CHART_COLORS } from '@/types/bi';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart3, Package, Calendar } from 'lucide-react';

export function MonthlyTrendsCharts() {
  const { data, loading, error } = useMonthlyTrends({
    months_back: 12,
    include_stock: true
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-1/3 mb-4"></div>
                <div className="h-64 bg-muted rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-danger">
            <p className="text-sm">Failed to load monthly trends</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Prepare data for quantity trends chart
  const quantityTrendsData = data.quantity_billed_trends.map(item => ({
    month: new Date(item.month + '-01').toLocaleDateString('en', { month: 'short', year: '2-digit' }),
    quantity: item.total_quantity,
    ...Object.fromEntries(
      item.by_depot.map(depot => [depot.depot_name.replace(' Depot', ''), depot.quantity])
    )
  }));

  // Prepare data for order trends chart
  const orderTrendsData = data.order_trends.map(item => ({
    month: new Date(item.month + '-01').toLocaleDateString('en', { month: 'short', year: '2-digit' }),
    total: item.total_orders,
    regular: item.regular_orders,
    stock: item.stock_orders
  }));

  // Get latest month's data for pie chart
  const latestMonth = data.quantity_billed_trends[data.quantity_billed_trends.length - 1];
  const depotPieData = latestMonth?.by_depot.map(depot => ({
    name: depot.depot_name.replace(' Depot', ''),
    value: depot.quantity,
    percentage: ((depot.quantity / latestMonth.total_quantity) * 100).toFixed(1)
  })) || [];

  const productPieData = latestMonth?.by_product.slice(0, 5).map((product, index) => ({
    name: product.product_name,
    value: product.quantity,
    percentage: ((product.quantity / latestMonth.total_quantity) * 100).toFixed(1),
    color: Object.values(CHART_COLORS)[index % Object.values(CHART_COLORS).length]
  })) || [];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Quantity Trends */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Quantity Billed Trends</span>
              <Badge variant="info">12 Months</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={quantityTrendsData}>
                  <defs>
                    <linearGradient id="quantityGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.8}/>
                      <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `${value.toLocaleString()} MT`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                      color: 'hsl(var(--card-foreground))'
                    }}
                    formatter={(value: number, name: string) => [
                      `${Number(value).toLocaleString()} MT`,
                      name
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="quantity"
                    stroke={CHART_COLORS.primary}
                    fillOpacity={1}
                    fill="url(#quantityGradient)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Order Trends */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Order Volume Trends</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderTrendsData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="month" 
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                      color: 'hsl(var(--card-foreground))'
                    }}
                  />
                  <Legend />
                  <Bar 
                    dataKey="regular" 
                    name="Regular Orders"
                    fill={CHART_COLORS.primary}
                    radius={[2, 2, 0, 0]}
                  />
                  <Bar 
                    dataKey="stock" 
                    name="Stock Orders"
                    fill={CHART_COLORS.secondary}
                    radius={[2, 2, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5" />
                <span>Distribution by Depot</span>
                <Badge variant="secondary">
                  {latestMonth ? new Date(latestMonth.month + '-01').toLocaleDateString('en', { month: 'long', year: 'numeric' }) : 'Latest'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={depotPieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name} (${percentage}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {depotPieData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={Object.values(CHART_COLORS)[index % Object.values(CHART_COLORS).length]} 
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        color: 'hsl(var(--card-foreground))'
                      }}
                      formatter={(value: number) => [`${Number(value).toLocaleString()} MT`, 'Quantity']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Top Products</span>
                <Badge variant="secondary">Top 5</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {productPieData.map((product, index) => (
                  <motion.div
                    key={product.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: product.color }}
                      ></div>
                      <div>
                        <div className="font-medium text-sm">{product.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {product.value.toLocaleString()} MT
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {product.percentage}%
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}