import { storage } from './storage';
import type {
  ExecutiveSummaryResponse,
  StockAnalyticsResponse,
  MonthlyTrendsResponse,
  DepotAnalyticsResponse,
  OperationsLiveResponse,
  CommonFilters,
  MonthlyTrendsFilters,
  APIError
} from '@/types/bi';

const BI_API_BASE = '/api/bi/';

class BIAPIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public detail?: string
  ) {
    super(message);
    this.name = 'BIAPIError';
  }
}

async function biApiFetch<T>(endpoint: string, params?: Record<string, string | number | boolean | string[]>): Promise<T> {
  const token = storage.getToken();
  
  if (!token) {
    throw new BIAPIError('Authentication token not found - please log in again', 401);
  }

  // Fix URL construction - handle both relative and absolute base URLs
  let fullUrl: string;
  if (BI_API_BASE.startsWith('/')) {
    // Relative URL for proxy
    fullUrl = `${BI_API_BASE}${endpoint}`;
  } else {
    // Absolute URL
    const url = new URL(endpoint, BI_API_BASE);
    fullUrl = url.toString();
  }
  
  // Add query parameters
  if (params && Object.keys(params).length > 0) {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => searchParams.append(`${key}[]`, v));
        } else {
          searchParams.set(key, String(value));
        }
      }
    });
    
    if (searchParams.toString()) {
      fullUrl += `?${searchParams.toString()}`;
    }
  }


  try {
    const response = await fetch(fullUrl, {
      headers: {
        'Authorization': `Token ${token}`,
        'Content-Type': 'application/json',
      },
    });


    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorDetail: string | undefined;

      try {
        const errorData: APIError = await response.json();
        errorMessage = errorData.error || errorMessage;
        errorDetail = errorData.detail;
      } catch (parseError) {
        // Try to get response as text
        try {
          const errorText = await response.text();
          errorMessage = errorText || errorMessage;
        } catch {
          // Use default message
        }
      }
      throw new BIAPIError(errorMessage, response.status, errorDetail);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof BIAPIError) {
      throw error;
    }
    
    throw new BIAPIError(
      `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

// Executive Summary API
export async function fetchExecutiveSummary(
  filters: CommonFilters = {}
): Promise<ExecutiveSummaryResponse> {
  return biApiFetch<ExecutiveSummaryResponse>('executive-summary/', filters as Record<string, string | number | boolean | string[]>);
}

// Stock Analytics API  
export async function fetchStockAnalytics(
  filters: CommonFilters & { product_ids?: string[] } = {}
): Promise<StockAnalyticsResponse> {
  return biApiFetch<StockAnalyticsResponse>('stock-analytics/', filters as Record<string, string | number | boolean | string[]>);
}

// Monthly Trends API
export async function fetchMonthlyTrends(
  filters: MonthlyTrendsFilters = {}
): Promise<MonthlyTrendsResponse> {
  return biApiFetch<MonthlyTrendsResponse>('monthly-trends/', filters as Record<string, string | number | boolean | string[]>);
}

// Depot Analytics API
export async function fetchDepotAnalytics(
  filters: Omit<CommonFilters, 'depot_id'> = {}
): Promise<DepotAnalyticsResponse> {
  return biApiFetch<DepotAnalyticsResponse>('depot-analytics/', filters as Record<string, string | number | boolean | string[]>);
}

// Operations Live API
export async function fetchOperationsLive(): Promise<OperationsLiveResponse> {
  return biApiFetch<OperationsLiveResponse>('operations-live/');
}

// Utility function to build query parameters
export function buildQueryParams(filters: Record<string, string | number | boolean | string[]>): URLSearchParams {
  const params = new URLSearchParams();
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(v => params.append(`${key}[]`, v));
      } else {
        params.set(key, String(value));
      }
    }
  });
  
  return params;
}

// Export the error class for use in hooks
export { BIAPIError };