'use client';

import { useMonthlyTrends } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  Cell
} from 'recharts';
import { CHART_COLORS } from '@/types/bi';
import { motion } from 'framer-motion';
import { Building2, TrendingUp, Award } from 'lucide-react';

export function DepotPerformanceChart() {
  const { data, loading, error } = useMonthlyTrends({
    months_back: 12,
    include_stock: true
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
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
            <p className="text-sm">Failed to load depot performance</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Prepare data for depot efficiency trends
  const depotColors = Object.values(CHART_COLORS);
  const efficiencyData = data.depot_performance[0]?.monthly_data.map(monthData => {
    const result: Record<string, string | number> = {
      month: new Date(monthData.month + '-01').toLocaleDateString('en', { month: 'short', year: '2-digit' })
    };
    
    data.depot_performance.forEach((depot) => {
      const depotMonthData = depot.monthly_data.find(d => d.month === monthData.month);
      result[depot.depot_name.replace(' Depot', '')] = depotMonthData?.efficiency_score || 0;
    });
    
    return result;
  }) || [];

  // Prepare data for quantity vs orders scatter plot
  const scatterData = data.depot_performance.map((depot, index) => {
    const latestData = depot.monthly_data[depot.monthly_data.length - 1];
    return {
      depot: depot.depot_name.replace(' Depot', ''),
      orders: latestData?.orders || 0,
      quantity: latestData?.quantity || 0,
      efficiency: latestData?.efficiency_score || 0,
      color: depotColors[index % depotColors.length]
    };
  });

  // Calculate depot rankings
  const depotRankings = data.depot_performance
    .map(depot => {
      const latestData = depot.monthly_data[depot.monthly_data.length - 1];
      return {
        name: depot.depot_name,
        efficiency: latestData?.efficiency_score || 0,
        orders: latestData?.orders || 0,
        quantity: latestData?.quantity || 0
      };
    })
    .sort((a, b) => b.efficiency - a.efficiency);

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Depot Performance Analysis</h2>
          <p className="text-sm text-muted-foreground">
            Individual depot efficiency and comparative performance metrics
          </p>
        </div>
        <Badge variant="info">
          {data.depot_performance.length} Depots
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Efficiency Trends */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Efficiency Trends</span>
                <Badge variant="secondary">12 Months</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={efficiencyData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis 
                      dataKey="month" 
                      className="text-xs"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      className="text-xs"
                      tick={{ fontSize: 12 }}
                      domain={[0, 100]}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        color: 'hsl(var(--card-foreground))'
                      }}
                      formatter={(value: number, name: string) => [
                        `${Number(value).toFixed(1)}%`,
                        name
                      ]}
                    />
                    <Legend />
                    {data.depot_performance.map((depot, index) => (
                      <Line
                        key={depot.depot_name}
                        type="monotone"
                        dataKey={depot.depot_name.replace(' Depot', '')}
                        stroke={depotColors[index % depotColors.length]}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Orders vs Quantity Scatter */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5" />
                <span>Orders vs Quantity</span>
                <Badge variant="secondary">Current Month</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart data={scatterData}>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis 
                      type="number"
                      dataKey="orders"
                      name="Orders"
                      className="text-xs"
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      type="number"
                      dataKey="quantity"
                      name="Quantity"
                      className="text-xs"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `${value} MT`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                        color: 'hsl(var(--card-foreground))'
                      }}
                      formatter={(value: number, name: string) => {
                        if (name === 'Orders') return [value, 'Orders'];
                        if (name === 'Quantity') return [`${value} MT`, 'Quantity'];
                        return [value, name];
                      }}
                      labelFormatter={(label, payload) => {
                        const data = payload?.[0]?.payload;
                        return data ? `${data.depot} (${data.efficiency}% efficiency)` : '';
                      }}
                    />
                    <Scatter 
                      name="Depots" 
                      data={scatterData} 
                      fill={CHART_COLORS.primary}
                    >
                      {scatterData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Depot Rankings */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5" />
              <span>Depot Performance Rankings</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {depotRankings.map((depot, index) => (
                <motion.div
                  key={depot.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                      ${index === 0 ? 'bg-success text-success-foreground' :
                        index === 1 ? 'bg-warning text-warning-foreground' :
                        index === 2 ? 'bg-danger text-danger-foreground' :
                        'bg-muted-foreground text-muted'
                      }
                    `}>
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">{depot.name}</h4>
                      <p className="text-xs text-muted-foreground">
                        {depot.orders} orders • {depot.quantity.toLocaleString()} MT
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-foreground">
                      {depot.efficiency.toFixed(1)}%
                    </div>
                    <Badge 
                      variant={
                        depot.efficiency >= 90 ? 'success' : 
                        depot.efficiency >= 70 ? 'warning' : 
                        'danger'
                      }
                      className="text-xs"
                    >
                      Efficiency
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}