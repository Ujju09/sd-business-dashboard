import { AuthResponse, LoginCredentials, User, ApiError } from '@/types/auth';

const BASE_URL = '/api';

class AuthAPI {
  private getHeaders(token?: string): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Token ${token}`;
    }

    return headers;
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      let errorDetails: Record<string, string[]> | undefined;

      try {
        const errorData = await response.json();
        if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.non_field_errors) {
          errorMessage = errorData.non_field_errors.join(', ');
        } else if (typeof errorData === 'object') {
          errorDetails = errorData;
          errorMessage = Object.entries(errorData)
            .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
            .join('; ');
        }
      } catch {
        // If we can't parse the error, use the default message
      }

      const error: ApiError = {
        message: errorMessage,
        status: response.status,
        details: errorDetails,
      };
      
      throw error;
    }

    return response.json();
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    console.log('🌐 Making login API call to:', `${BASE_URL}/auth/login`);
    console.log('🌐 Request payload:', credentials);
    
    try {
      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      console.log('🌐 API response status:', response.status);
      console.log('🌐 API response headers:', Object.fromEntries(response.headers.entries()));
      
      const result = await this.handleResponse<AuthResponse>(response);
      console.log('🌐 Parsed API response:', result);
      
      return result;
    } catch (error) {
      console.error('🌐 Network error during login:', error);
      
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        throw new Error('Network error: Unable to connect to the server. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  }

  async logout(): Promise<void> {
    // No server-side logout API available - handle locally only
    console.log('🌐 Performing local logout (no server API call needed)');
  }

  async getCurrentUser(token: string): Promise<User> {
    console.log('🌐 Fetching user data from:', `${BASE_URL}/auth/profile`);
    console.log('🌐 Using token:', token ? `${token.substring(0, 10)}...` : 'null');
    
    try {
      const response = await fetch(`${BASE_URL}/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Token ${token}`,
        },
      });

      console.log('🌐 User API response status:', response.status);
      console.log('🌐 User API response headers:', Object.fromEntries(response.headers.entries()));
      
      const result = await this.handleResponse<User>(response);
      console.log('🌐 User API parsed response:', result);
      
      return result;
    } catch (error) {
      console.error('🌐 Network error during user fetch:', error);
      
      if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
        throw new Error('Network error: Unable to connect to the server. Please check your internet connection and try again.');
      }
      
      throw error;
    }
  }

  async verifyToken(token: string): Promise<boolean> {
    try {
      await this.getCurrentUser(token);
      return true;
    } catch {
      return false;
    }
  }
}

export const authAPI = new AuthAPI();