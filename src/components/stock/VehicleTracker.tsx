'use client';

import { useStockAnalytics } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Truck, MapPin, Clock, Package, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

export function VehicleTracker() {
  const { data, loading, error, refetch } = useStockAnalytics();

  if (loading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded w-1/3 mb-4"></div>
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-muted rounded"></div>
                ))}
              </div>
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
            <p className="text-sm">Failed to load vehicle data</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (quantity: number) => {
    if (quantity >= 200) return 'success';
    if (quantity >= 100) return 'warning';
    return 'danger';
  };

  const getStatusIcon = (quantity: number) => {
    if (quantity >= 200) return Package;
    if (quantity >= 100) return AlertCircle;
    return AlertCircle;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Truck className="h-5 w-5" />
                <span>Live Vehicle Tracking</span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant="info">
                  {data.vehicles_with_stock.length} Active
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  className="h-8"
                >
                  Refresh
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <AnimatePresence mode="popLayout">
              {data.vehicles_with_stock.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-8"
                >
                  <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    No vehicles with stock currently tracked
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  {data.vehicles_with_stock.map((vehicle, index) => {
                    const StatusIcon = getStatusIcon(vehicle.stock_quantity);
                    const statusColor = getStatusColor(vehicle.stock_quantity);
                    
                    return (
                      <motion.div
                        key={vehicle.vehicle_id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.1 }}
                        className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className={`p-2 rounded-full bg-${statusColor} text-${statusColor}-foreground`}>
                              <StatusIcon className="w-4 h-4" />
                            </div>
                            
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h4 className="font-medium text-foreground">
                                  {vehicle.truck_number}
                                </h4>
                                <Badge variant={statusColor as 'success' | 'warning' | 'danger'} className="text-xs">
                                  {vehicle.stock_quantity.toLocaleString()} MT
                                </Badge>
                              </div>
                              
                              <div className="flex items-center space-x-4 mt-1 text-xs text-muted-foreground">
                                <div className="flex items-center space-x-1">
                                  <MapPin className="w-3 h-3" />
                                  <span>{vehicle.depot_name}</span>
                                </div>
                                
                                <div className="flex items-center space-x-1">
                                  <Clock className="w-3 h-3" />
                                  <span>
                                    {formatDistanceToNow(new Date(vehicle.last_updated), { 
                                      addSuffix: true 
                                    })}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="text-right">
                            <Button variant="outline" size="sm" className="h-8">
                              Track
                            </Button>
                          </div>
                        </div>

                        {/* Progress bar for load capacity */}
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                            <span>Load Capacity</span>
                            <span>{((vehicle.stock_quantity / 300) * 100).toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <motion.div
                              className={`h-2 rounded-full bg-${statusColor}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min((vehicle.stock_quantity / 300) * 100, 100)}%` }}
                              transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                            />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Stats */}
      {data.vehicles_with_stock.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Fleet Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-success">
                    {data.vehicles_with_stock.filter(v => v.stock_quantity >= 200).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Full Load</div>
                </div>
                
                <div>
                  <div className="text-lg font-bold text-warning">
                    {data.vehicles_with_stock.filter(v => v.stock_quantity >= 100 && v.stock_quantity < 200).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Partial Load</div>
                </div>
                
                <div>
                  <div className="text-lg font-bold text-danger">
                    {data.vehicles_with_stock.filter(v => v.stock_quantity < 100).length}
                  </div>
                  <div className="text-xs text-muted-foreground">Light Load</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}