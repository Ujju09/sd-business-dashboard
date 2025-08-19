'use client';

import { Header } from '@/components/layout/Header';
import { DepotOverview } from '@/components/depots/DepotOverview';
import { DepotComparison } from '@/components/depots/DepotComparison';
import { DepotPerformanceMetrics } from '@/components/depots/DepotPerformanceMetrics';

export default function DepotsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        title="Depot Analysis" 
        description="Individual depot performance and comparative analysis"
        showFilters={true}
      />
      
      <div className="flex-1 p-6 space-y-8">
        {/* Depot Overview */}
        <DepotOverview />
        
        {/* Depot Comparison */}
        <DepotComparison />
        
        {/* Performance Metrics */}
        <DepotPerformanceMetrics />
      </div>
    </div>
  );
}