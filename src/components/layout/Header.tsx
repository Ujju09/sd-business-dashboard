'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useFilters } from '@/contexts/FilterContext';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { DateRangePicker } from '../filters/DateRangePicker';
import { DepotSelector } from '../filters/DepotSelector';
import {
  User,
  LogOut,
  Filter,
  Download,
  Bell,
  ChevronDown,
  X,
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
  const { 
    filters, 
    updateFilter, 
    resetFilters, 
    applyFilters, 
    hasActiveFilters,
    isFilterMenuOpen,
    setIsFilterMenuOpen 
  } = useFilters();
  const [showUserMenu, setShowUserMenu] = useState(false);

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
                onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
                className={clsx(
                  "flex items-center space-x-2",
                  hasActiveFilters && "border-primary text-primary"
                )}
              >
                <Filter className="h-4 w-4" />
                <span>Filters</span>
                {hasActiveFilters && (
                  <Badge variant="primary" className="ml-1 h-4 w-4 p-0 text-xs">
                    !
                  </Badge>
                )}
                <ChevronDown className={clsx(
                  "h-4 w-4 transition-transform",
                  isFilterMenuOpen && "transform rotate-180"
                )} />
              </Button>

              {isFilterMenuOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsFilterMenuOpen(false)}
                  />
                  
                  {/* Filter Panel */}
                  <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-lg shadow-lg z-50">
                    <div className="p-4">
                      {/* Header */}
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium">Filter Options</h3>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsFilterMenuOpen(false)}
                          className="h-6 w-6 p-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      {/* Date Range Filter */}
                      <div className="mb-4">
                        <DateRangePicker
                          startDate={filters.start_date}
                          endDate={filters.end_date}
                          onStartDateChange={(date) => updateFilter('start_date', date)}
                          onEndDateChange={(date) => updateFilter('end_date', date)}
                        />
                      </div>

                      {/* Depot Filter */}
                      <div className="mb-4">
                        <DepotSelector
                          selectedDepotId={filters.depot_id}
                          onDepotChange={(depotId) => updateFilter('depot_id', depotId)}
                        />
                      </div>

                      {/* Include Stock Filter */}
                      <div className="mb-4">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.include_stock}
                            onChange={(e) => updateFilter('include_stock', e.target.checked)}
                            className="rounded border-border text-primary focus:ring-primary"
                          />
                          <span className="text-sm">Include stock orders</span>
                        </label>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex justify-between">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={resetFilters}
                          disabled={!hasActiveFilters}
                        >
                          Reset
                        </Button>
                        <Button 
                          size="sm"
                          onClick={applyFilters}
                        >
                          Apply Filters
                        </Button>
                      </div>

                      {/* Active Filters Summary */}
                      {hasActiveFilters && (
                        <div className="mt-3 pt-3 border-t border-border">
                          <div className="text-xs text-muted-foreground mb-2">Active filters:</div>
                          <div className="flex flex-wrap gap-1">
                            {filters.depot_id !== 'all' && (
                              <Badge variant="secondary" className="text-xs">
                                Depot: {filters.depot_id}
                              </Badge>
                            )}
                            {filters.start_date && (
                              <Badge variant="secondary" className="text-xs">
                                From: {filters.start_date}
                              </Badge>
                            )}
                            {filters.end_date && (
                              <Badge variant="secondary" className="text-xs">
                                To: {filters.end_date}
                              </Badge>
                            )}
                            {!filters.include_stock && (
                              <Badge variant="secondary" className="text-xs">
                                Exclude stock
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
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