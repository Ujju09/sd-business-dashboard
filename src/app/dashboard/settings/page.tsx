'use client';

import { Header } from '@/components/layout/Header';
import { UserSettings } from '@/components/settings/UserSettings';
import { DashboardPreferences } from '@/components/settings/DashboardPreferences';
import { DataExportSettings } from '@/components/settings/DataExportSettings';

export default function SettingsPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        title="Settings" 
        description="Application settings and user preferences"
        showFilters={false}
      />
      
      <div className="flex-1 p-6 space-y-8">
        {/* User Settings */}
        <UserSettings />
      </div>
    </div>
  );
}