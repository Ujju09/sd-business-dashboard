'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  User,
  LogOut,
  Calendar,
  Filter,
  Download,
  Bell,
  ChevronDown,
} from 'lucide-react';
import { clsx } from 'clsx';

interface HeaderProps {
  title: string;
  description?: string;
  showFilters?: boolean;
  className?: string;
}

export function Header({ 
  title, 
  description, 
  showFilters = false, 
  className 
}: HeaderProps) {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className={clsx(
      'bg-card border-b border-border px-6 py-4',
      className
    )}>
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-foreground truncate">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {/* Filters */}
          {showFilters && (
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilterMenu(!showFilterMenu)}
                className="flex items-center space-x-2"
              >
                <Filter className="h-4 w-4" />
                <span>Filters</span>
                <ChevronDown className="h-4 w-4" />
              </Button>

              {showFilterMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-lg shadow-lg z-50">
                  <div className="p-4">
                    <h3 className="text-sm font-medium mb-3">Filter Options</h3>
                    
                    {/* Date Range */}
                    <div className="mb-4">
                      <label className="text-xs text-muted-foreground mb-2 block">
                        Date Range
                      </label>
                      <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm">
                          <Calendar className="h-4 w-4 mr-2" />
                          Select Date Range
                        </Button>
                      </div>
                    </div>

                    {/* Depot Filter */}
                    <div className="mb-4">
                      <label className="text-xs text-muted-foreground mb-2 block">
                        Depot
                      </label>
                      <select className="w-full px-3 py-2 text-sm border border-border rounded-md bg-background">
                        <option value="all">All Depots</option>
                        <option value="1">Nagar Untari Depot</option>
                        <option value="2">Central Depot</option>
                        <option value="3">East Depot</option>
                      </select>
                    </div>

                    <div className="flex justify-between">
                      <Button variant="outline" size="sm">
                        Reset
                      </Button>
                      <Button size="sm">
                        Apply Filters
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Export Button */}
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>

          {/* Notifications */}
          <div className="relative">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 text-xs">
                3
              </Badge>
            </Button>
          </div>

          {/* User Menu */}
          <div className="relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2"
            >
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <User className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-foreground">
                  {user?.first_name && user?.last_name 
                    ? `${user.first_name} ${user.last_name}`
                    : user?.username || 'User'
                  }
                </p>
                <p className="text-xs text-muted-foreground">
                  {user?.email}
                </p>
              </div>
              <ChevronDown className="h-4 w-4" />
            </Button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-lg shadow-lg z-50">
                <div className="p-4">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                      <User className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {user?.first_name && user?.last_name 
                          ? `${user.first_name} ${user.last_name}`
                          : user?.username || 'User'
                        }
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  
                  <div className="border-t border-border pt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLogout}
                      className="w-full justify-start text-danger hover:text-danger-foreground hover:bg-danger"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}