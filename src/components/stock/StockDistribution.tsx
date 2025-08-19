'use client';

import { useStockAnalytics } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { CHART_COLORS } from '@/types/bi';
import { motion } from 'framer-motion';
import { Building2, Package } from 'lucide-react';

export function StockDistribution() {
  const { data, loading, error } = useStockAnalytics();

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-1/3 mb-4"></div>
              <div className="h-64 bg-muted rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !data) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-danger">
            <p className="text-sm">Failed to load stock distribution</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Prepare data for depot distribution pie chart
  const depotPieData = data.stock_by_depot.map((depot, index) => ({
    name: depot.depot_name.replace(' Depot', ''),
    value: depot.stock_quantity,
    percentage: depot.percentage_of_total,
    color: Object.values(CHART_COLORS)[index % Object.values(CHART_COLORS).length]
  }));

  // Prepare data for product bar chart
  const productBarData = data.stock_by_product.slice(0, 5).map(product => ({
    name: product.product_name,
    quantity: product.stock_quantity,
    percentage: product.percentage
  }));

  return (
    <div className="space-y-6">
      {/* Depot Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Building2 className="h-5 w-5" />
              <span>Stock by Depot</span>
              <Badge variant="secondary">Distribution</Badge>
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
                    label={({ name, percentage }) => `${name} (${percentage.toFixed(1)}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {depotPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                      color: 'hsl(var(--card-foreground))'
                    }}
                    formatter={(value: number) => [
                      `${value.toLocaleString()} MT`,
                      'Stock Quantity'
                    ]}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Product Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Package className="h-5 w-5" />
              <span>Stock by Product</span>
              <Badge variant="secondary">Top 8</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={productBarData}
                  layout="vertical"
                  margin={{ top: 20, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    type="number"
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `${value.toLocaleString()}`}
                  />
                  <YAxis 
                    type="category"
                    dataKey="name"
                    className="text-xs"
                    tick={{ fontSize: 12 }}
                    width={80}
                  />
                  
                  <Bar 
                    dataKey="quantity" 
                    fill={CHART_COLORS.success}
                    radius={[0, 4, 4, 0]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                      color: 'hsl(var(--card-foreground))'
                    }}
                    formatter={(value: number) => [`${value.toLocaleString()} MT`, 'Stock Quantity']}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      
    </div>
  );
}