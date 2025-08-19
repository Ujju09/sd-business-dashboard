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
  console.group(`🔍 BI API Request: ${endpoint}`);
  
  const token = storage.getToken();
  console.log('📧 Token status:', token ? `✅ Found (${token.substring(0, 10)}...)` : '❌ Missing');
  
  if (!token) {
    console.error('❌ No authentication token found');
    console.groupEnd();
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
    console.log('📋 Request parameters:', params);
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

  console.log('🌐 Final URL:', fullUrl);
  console.log('🔑 Authorization Header:', `Token ${token.substring(0, 10)}...`);

  try {
    const response = await fetch(fullUrl, {
      headers: {
        'Authorization': `Token ${token}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('📡 Response Status:', response.status, response.statusText);
    console.log('📡 Response Headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorDetail: string | undefined;

      try {
        const errorData: APIError = await response.json();
        console.error('❌ Error Response Data:', errorData);
        errorMessage = errorData.error || errorMessage;
        errorDetail = errorData.detail;
      } catch (parseError) {
        console.error('❌ Failed to parse error response:', parseError);
        // Try to get response as text
        try {
          const errorText = await response.text();
          console.error('❌ Error Response Text:', errorText);
          errorMessage = errorText || errorMessage;
        } catch {
          // Use default message
        }
      }

      console.groupEnd();
      throw new BIAPIError(errorMessage, response.status, errorDetail);
    }

    const data = await response.json();
    console.log('✅ Response Data:', data);
    console.groupEnd();
    return data;
  } catch (error) {
    console.error('💥 Request failed:', error);
    console.groupEnd();
    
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