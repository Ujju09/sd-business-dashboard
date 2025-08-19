'use client';

import { Header } from '@/components/layout/Header';
import { ExecutiveSummary } from '@/components/dashboard/ExecutiveSummary';
// import { QuickActions } from '@/components/dashboard/QuickActions';
// import { RecentAlerts } from '@/components/dashboard/RecentAlerts';
// import { APIHealthCheck } from '@/components/debug/APIHealthCheck';

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        title="Dashboard Overview" 
        description="Executive summary and key performance indicators"
        showFilters={true}
      />
      
      <div className="flex-1 p-6 space-y-8">
        <ExecutiveSummary />
        
      </div>
    </div>
  );
}