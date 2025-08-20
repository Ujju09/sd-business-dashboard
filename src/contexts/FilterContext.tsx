'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { CommonFilters } from '@/types/bi';

interface FilterContextType {
  filters: CommonFilters;
  updateFilter: (key: keyof CommonFilters, value: string | boolean | undefined) => void;
  updateFilters: (newFilters: Partial<CommonFilters>) => void;
  resetFilters: () => void;
  applyFilters: () => void;
  hasActiveFilters: boolean;
  isFilterMenuOpen: boolean;
  setIsFilterMenuOpen: (open: boolean) => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

const STORAGE_KEY = 'dashboard-filters';

const DEFAULT_FILTERS: CommonFilters = {
  depot_id: 'all',
  start_date: undefined,
  end_date: undefined,
  include_stock: true,
};

interface FilterProviderProps {
  children: React.ReactNode;
}

export function FilterProvider({ children }: FilterProviderProps) {
  const [filters, setFilters] = useState<CommonFilters>(DEFAULT_FILTERS);
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);

  // Load filters from localStorage on mount
  useEffect(() => {
    try {
      const savedFilters = localStorage.getItem(STORAGE_KEY);
      if (savedFilters) {
        const parsedFilters = JSON.parse(savedFilters);
        setFilters({ ...DEFAULT_FILTERS, ...parsedFilters });
      }
    } catch (error) {
      console.warn('Failed to load saved filters:', error);
    }
  }, []);

  // Save filters to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
    } catch (error) {
      console.warn('Failed to save filters:', error);
    }
  }, [filters]);

  const updateFilter = useCallback((key: keyof CommonFilters, value: string | boolean | undefined) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value
    }));
  }, []);

  const updateFilters = useCallback((newFilters: Partial<CommonFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const applyFilters = useCallback(() => {
    setIsFilterMenuOpen(false);
  }, []);

  // Check if any filters are active (different from defaults)
  const hasActiveFilters = Boolean(
    filters.depot_id !== 'all' ||
    filters.start_date ||
    filters.end_date ||
    filters.include_stock !== DEFAULT_FILTERS.include_stock
  );

  const contextValue: FilterContextType = {
    filters,
    updateFilter,
    updateFilters,
    resetFilters,
    applyFilters,
    hasActiveFilters,
    isFilterMenuOpen,
    setIsFilterMenuOpen,
  };

  return (
    <FilterContext.Provider value={contextValue}>
      {children}
    </FilterContext.Provider>
  );
}

export function useFilters(): FilterContextType {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
}