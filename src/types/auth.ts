export interface User {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  username?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  key?: string; // Token from Django rest_auth
  token?: string; // Alternative token field name
  user?: User;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export interface ApiError {
  message: string;
  status?: number;
  details?: Record<string, string[]>;
}