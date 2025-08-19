'use client';

import { Header } from '@/components/layout/Header';
import { StockOverview } from '@/components/stock/StockOverview';
import { StockDistribution } from '@/components/stock/StockDistribution';
// import { VehicleTracker } from '@/components/stock/VehicleTracker';

export default function StockPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        title="Stock Management" 
        description="Real-time stock tracking and distribution analytics"
        showFilters={true}
      />
      
      <div className="flex-1 p-6 space-y-8">
        {/* Stock Overview */}
        <StockOverview />
        
        {/* Stock Distribution and Vehicle Tracking */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StockDistribution />
        </div>
      </div>
    </div>
  );
}