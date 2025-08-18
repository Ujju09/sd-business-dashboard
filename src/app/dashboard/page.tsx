'use client';

import { useAuth } from '@/contexts/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="border-4 border-dashed border-black/[.08] dark:border-white/[.145] rounded-lg h-96 p-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Welcome to your Dashboard
          </h2>
          <p className="text-foreground/70 mb-8">
            You have successfully logged in to the business dashboard.
          </p>
          
          {user && (
            <div className="bg-black/[.05] dark:bg-white/[.06] rounded-lg p-6 max-w-md mx-auto">
              <h3 className="text-lg font-semibold text-foreground mb-4">User Information</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-foreground/70">Email:</dt>
                  <dd className="text-foreground font-mono">{user.email}</dd>
                </div>
                {user.first_name && (
                  <div className="flex justify-between">
                    <dt className="text-foreground/70">First Name:</dt>
                    <dd className="text-foreground">{user.first_name}</dd>
                  </div>
                )}
                {user.last_name && (
                  <div className="flex justify-between">
                    <dt className="text-foreground/70">Last Name:</dt>
                    <dd className="text-foreground">{user.last_name}</dd>
                  </div>
                )}
                {user.username && (
                  <div className="flex justify-between">
                    <dt className="text-foreground/70">Username:</dt>
                    <dd className="text-foreground font-mono">{user.username}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-foreground/70">User ID:</dt>
                  <dd className="text-foreground font-mono">{user.id}</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}