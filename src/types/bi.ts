// BI API TypeScript Interfaces

export interface DateRange {
  start: string; // YYYY-MM-DD
  end: string; // YYYY-MM-DD
}

export interface CommonFilters {
  depot_id?: string | 'all';
  start_date?: string;
  end_date?: string;
  include_stock?: boolean;
}

// Executive Summary API Types
export interface ExecutiveSummaryKPIs {
  total_orders: number;
  stock_orders: number;
  regular_orders: number;
  total_quantity_billed: number;
  active_vehicles: number;
  vehicles_with_stock: number;
  completion_rate: number;
}

export interface ExecutiveSummaryTrends {
  orders_month_over_month: number;
  quantity_month_over_month: number;
  efficiency_trend: 'improving' | 'declining' | 'stable';
}

export interface ExecutiveSummaryResponse {
  date_range: string;
  depot_filter: string;
  kpis: ExecutiveSummaryKPIs;
  trends: ExecutiveSummaryTrends;
}

// Stock Analytics API Types
export interface StockSummary {
  total_stock_orders: number;
  total_stock_quantity: number;
  vehicles_carrying_stock: number;
  average_stock_per_vehicle: number;
}

export interface StockByDepot {
  depot_id: number;
  depot_name: string;
  stock_orders: number;
  stock_quantity: number;
  vehicles_count: number;
  percentage_of_total: number;
}

export interface StockByProduct {
  product_name: string;
  stock_quantity: number;
  percentage: number;
}

export interface VehicleWithStock {
  vehicle_id: number;
  truck_number: string;
  depot_name: string;
  stock_quantity: number;
  last_updated: string;
}

export interface StockAnalyticsResponse {
  stock_summary: StockSummary;
  stock_by_depot: StockByDepot[];
  stock_by_product: StockByProduct[];
  vehicles_with_stock: VehicleWithStock[];
}

// Monthly Trends API Types
export interface DepotQuantity {
  depot_name: string;
  quantity: number;
}

export interface ProductQuantity {
  product_name: string;
  quantity: number;
}

export interface MonthlyQuantityTrend {
  month: string; // YYYY-MM
  total_quantity: number;
  by_depot: DepotQuantity[];
  by_product: ProductQuantity[];
}

export interface MonthlyOrderTrend {
  month: string; // YYYY-MM
  total_orders: number;
  stock_orders: number;
  regular_orders: number;
}

export interface MonthlyDepotData {
  month: string; // YYYY-MM
  orders: number;
  quantity: number;
  efficiency_score: number;
}

export interface DepotPerformance {
  depot_name: string;
  monthly_data: MonthlyDepotData[];
}

export interface MonthlyTrendsFilters extends CommonFilters {
  granularity?: 'monthly' | 'weekly';
  months_back?: number;
}

export interface MonthlyTrendsResponse {
  quantity_billed_trends: MonthlyQuantityTrend[];
  order_trends: MonthlyOrderTrend[];
  depot_performance: DepotPerformance[];
}

// Depot Analytics API Types
export interface TopProduct {
  product_name: string;
  quantity: number;
}

export interface DepotMonthlyPerformance {
  month: string; // YYYY-MM
  orders: number;
  quantity: number;
}

export interface DepotSummary {
  depot_id: number;
  depot_name: string;
  total_orders: number;
  stock_orders: number;
  regular_orders: number;
  total_quantity: number;
  active_vehicles: number;
  completion_rate: number;
  top_products: TopProduct[];
  monthly_performance: DepotMonthlyPerformance[];
}

export interface DepotComparison {
  depot_name: string;
  orders_rank: number;
  quantity_rank: number;
  efficiency_rank: number;
}

export interface DepotAnalyticsResponse {
  depot_summary: DepotSummary[];
  depot_comparison: {
    performance_matrix: DepotComparison[];
  };
}

// Operations Live API Types
export interface TodayMetrics {
  orders_created: number;
  stock_orders_created: number;
  mrn_completed: number;
  orders_billed: number;
  vehicles_loaded: number;
}

export interface PendingActions {
  pending_mrn: number;
  pending_billing: number;
  overdue_orders: number;
}

export interface ActiveVehicle {
  truck_number: string;
  depot: string;
  status: 'carrying_stock' | 'loaded' | 'in_transit' | 'idle';
  quantity?: number;
}

export interface OperationsLiveResponse {
  today_metrics: TodayMetrics;
  pending_actions: PendingActions;
  active_vehicles: ActiveVehicle[];
}

// Chart Data Types for Recharts
export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface TimeSeriesDataPoint {
  date: string;
  value: number;
  label?: string;
  [key: string]: string | number | undefined;
}

// API Error Response
export interface APIError {
  error: string;
  detail?: string;
}

// Hook Return Types
export interface APIHookReturn<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

// Common Chart Colors (matching CSS variables)
export const CHART_COLORS = {
  primary: '#3b82f6',
  secondary: '#8b5cf6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4',
} as const;