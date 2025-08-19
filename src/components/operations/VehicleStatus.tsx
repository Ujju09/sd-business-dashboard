'use client';

import { useOperationsLive } from '@/hooks/useBIData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { 
  Truck, 
  MapPin, 
  Activity,
  Play,
  Pause,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function VehicleStatus() {
  const { data, loading, error } = useOperationsLive(30000);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3"></div>
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-12 bg-muted rounded"></div>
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
            <p className="text-sm">Failed to load vehicle status</p>
            <p className="text-xs text-muted-foreground mt-1">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'carrying_stock':
        return Activity;
      case 'loaded':
        return CheckCircle;
      case 'in_transit':
        return Play;
      case 'idle':
        return Pause;
      default:
        return AlertTriangle;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'carrying_stock':
        return 'warning';
      case 'loaded':
        return 'success';
      case 'in_transit':
        return 'info';
      case 'idle':
        return 'secondary';
      default:
        return 'danger';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'carrying_stock':
        return 'Carrying Stock';
      case 'loaded':
        return 'Loaded';
      case 'in_transit':
        return 'In Transit';
      case 'idle':
        return 'Idle';
      default:
        return 'Unknown';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Truck className="h-5 w-5" />
            <span>Vehicle Status</span>
          </div>
          <Badge variant="info">
            {data.active_vehicles.length} Active
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="popLayout">
          {data.active_vehicles.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8"
            >
              <Truck className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                No active vehicles at this time
              </p>
            </motion.div>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {data.active_vehicles.map((vehicle, index) => {
                const StatusIcon = getStatusIcon(vehicle.status);
                const statusColor = getStatusColor(vehicle.status);
                const statusLabel = getStatusLabel(vehicle.status);
                
                return (
                  <motion.div
                    key={`${vehicle.truck_number}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-border rounded-lg p-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-full bg-${statusColor}/20`}>
                          <StatusIcon className={`w-4 h-4 text-${statusColor}`} />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-foreground text-sm">
                              {vehicle.truck_number}
                            </h4>
                            <Badge 
                              variant={statusColor as 'warning' | 'success' | 'info' | 'secondary' | 'danger'}
                              className="text-xs"
                            >
                              {statusLabel}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center space-x-3 mt-1">
                            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3" />
                              <span>{vehicle.depot}</span>
                            </div>
                            
                            {vehicle.quantity && (
                              <div className="text-xs text-muted-foreground">
                                <span className="font-medium">{vehicle.quantity.toLocaleString()} MT</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>

        {/* Status Summary */}
        {data.active_vehicles.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 pt-4 border-t border-border"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              {Object.entries(
                data.active_vehicles.reduce((acc, vehicle) => {
                  acc[vehicle.status] = (acc[vehicle.status] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)
              ).map(([status, count]) => (
                <div key={status} className="space-y-1">
                  <div className="text-lg font-bold text-foreground">{count}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {getStatusLabel(status)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}