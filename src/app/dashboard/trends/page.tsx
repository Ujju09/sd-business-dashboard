'use client';

import { Header } from '@/components/layout/Header';
import { MonthlyTrendsCharts } from '@/components/charts/MonthlyTrendsCharts';
import { TrendsSummary } from '@/components/charts/TrendsSummary';
import { DepotPerformanceChart } from '@/components/charts/DepotPerformanceChart';

export default function TrendsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        title="Monthly Trends" 
        description="Month-on-month analysis and forecasting insights"
        showFilters={true}
      />
      
      <div className="flex-1 p-6 space-y-8">
        {/* Trends Summary */}
        <TrendsSummary />
        
        {/* Monthly Charts */}
        <MonthlyTrendsCharts />
        
        {/* Depot Performance */}
        <DepotPerformanceChart />
      </div>
    </div>
  );
}