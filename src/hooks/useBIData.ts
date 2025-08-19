'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  fetchExecutiveSummary,
  fetchStockAnalytics,
  fetchMonthlyTrends,
  fetchDepotAnalytics,
  fetchOperationsLive,
  BIAPIError
} from '@/lib/bi-api';
import type {
  ExecutiveSummaryResponse,
  StockAnalyticsResponse,
  MonthlyTrendsResponse,
  DepotAnalyticsResponse,
  OperationsLiveResponse,
  CommonFilters,
  MonthlyTrendsFilters,
  APIHookReturn
} from '@/types/bi';

// Generic hook for BI API calls
function useBIQuery<T>(
  queryFn: () => Promise<T>,
  dependencies: (string | number | boolean | undefined)[] = []
): APIHookReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await queryFn();
      setData(result);
    } catch (err) {
      const errorMessage = err instanceof BIAPIError 
        ? err.message 
        : 'An unexpected error occurred';
      setError(errorMessage);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch };
}

// Executive Summary Hook
export function useExecutiveSummary(
  filters: CommonFilters = {}
): APIHookReturn<ExecutiveSummaryResponse> {
  return useBIQuery(
    () => fetchExecutiveSummary(filters),
    [filters.depot_id, filters.start_date, filters.end_date, filters.include_stock]
  );
}

// Stock Analytics Hook
export function useStockAnalytics(
  filters: CommonFilters & { product_ids?: string[] } = {}
): APIHookReturn<StockAnalyticsResponse> {
  return useBIQuery(
    () => fetchStockAnalytics(filters),
    [
      filters.depot_id,
      filters.start_date,
      filters.end_date,
      filters.product_ids?.join(',')
    ]
  );
}

// Monthly Trends Hook
export function useMonthlyTrends(
  filters: MonthlyTrendsFilters = {}
): APIHookReturn<MonthlyTrendsResponse> {
  return useBIQuery(
    () => fetchMonthlyTrends(filters),
    [
      filters.depot_id,
      filters.granularity,
      filters.months_back,
      filters.include_stock
    ]
  );
}

// Depot Analytics Hook
export function useDepotAnalytics(
  filters: Omit<CommonFilters, 'depot_id'> = {}
): APIHookReturn<DepotAnalyticsResponse> {
  return useBIQuery(
    () => fetchDepotAnalytics(filters),
    [
      typeof filters.start_date === 'string' ? filters.start_date : undefined,
      typeof filters.end_date === 'string' ? filters.end_date : undefined,
      Boolean(filters.include_stock)
    ]
  );
}

// Operations Live Hook with auto-refresh
export function useOperationsLive(
  refreshInterval: number = 30000 // 30 seconds default
): APIHookReturn<OperationsLiveResponse> & { lastUpdated: Date | null } {
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  const baseHook = useBIQuery(() => fetchOperationsLive(), []);

  // Override the refetch to update lastUpdated
  const refetchWithTimestamp = useCallback(async () => {
    baseHook.refetch();
    setLastUpdated(new Date());
  }, [baseHook.refetch]);

  // Auto-refresh effect
  useEffect(() => {
    if (refreshInterval > 0) {
      const interval = setInterval(() => {
        refetchWithTimestamp();
      }, refreshInterval);

      return () => clearInterval(interval);
    }
  }, [refreshInterval, refetchWithTimestamp]);

  // Update timestamp when data changes
  useEffect(() => {
    if (baseHook.data && !baseHook.loading) {
      setLastUpdated(new Date());
    }
  }, [baseHook.data, baseHook.loading]);

  return {
    ...baseHook,
    refetch: refetchWithTimestamp,
    lastUpdated
  };
}

// Combined hook for dashboard overview
export function useDashboardOverview(filters: CommonFilters = {}) {
  const executiveSummary = useExecutiveSummary(filters);
  const stockAnalytics = useStockAnalytics(filters);
  const operationsLive = useOperationsLive(30000); // Refresh every 30s

  const loading = executiveSummary.loading || stockAnalytics.loading || operationsLive.loading;
  const error = executiveSummary.error || stockAnalytics.error || operationsLive.error;

  const refetchAll = useCallback(() => {
    executiveSummary.refetch();
    stockAnalytics.refetch();
    operationsLive.refetch();
  }, [executiveSummary, stockAnalytics, operationsLive]);

  return {
    executiveSummary: executiveSummary.data,
    stockAnalytics: stockAnalytics.data,
    operationsLive: operationsLive.data,
    loading,
    error,
    refetch: refetchAll,
    lastUpdated: operationsLive.lastUpdated
  };
}

// Custom hook for filter state management
export function useFilterState(initialFilters: CommonFilters = {}) {
  const [filters, setFilters] = useState<CommonFilters>(initialFilters);

  const updateFilter = useCallback((key: keyof CommonFilters, value: string | boolean) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateFilters = useCallback((newFilters: Partial<CommonFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  return {
    filters,
    updateFilter,
    updateFilters,
    resetFilters
  };
}