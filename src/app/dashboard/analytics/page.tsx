'use client';

import { Header } from '@/components/layout/Header';
import { AnalyticsOverview } from '@/components/analytics/AnalyticsOverview';
import { PerformanceComparison } from '@/components/analytics/PerformanceComparison';
import { HistoricalTrends } from '@/components/analytics/HistoricalTrends';

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        title="Advanced Analytics" 
        description="Comprehensive data analysis and performance insights"
        showFilters={true}
      />
      
      <div className="flex-1 p-6 space-y-8">
        {/* Analytics Overview */}
        <AnalyticsOverview />
        
        {/* Performance Comparison */}
        {/* <PerformanceComparison /> */}
        
        {/* Historical Trends */}
        {/* <HistoricalTrends /> */}
      </div>
    </div>
  );
}