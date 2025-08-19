'use client';

import { Header } from '@/components/layout/Header';
import { LiveMetrics } from '@/components/operations/LiveMetrics';
import { PendingActions } from '@/components/operations/PendingActions';
import { VehicleStatus } from '@/components/operations/VehicleStatus';
import { OperationsInsights } from '@/components/operations/OperationsInsights';

export default function OperationsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        title="Operations Monitor" 
        description="Live operational metrics and real-time monitoring"
        showFilters={false}
      />
      
      <div className="flex-1 p-6 space-y-8">
        {/* Live Metrics */}
        <LiveMetrics />
        
        {/* Pending Actions and Vehicle Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <VehicleStatus />
        </div>
        
        {/* Operations Insights */}
      
      </div>
    </div>
  );
}