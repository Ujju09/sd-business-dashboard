'use server';

import { redirect } from 'next/navigation';
import { authAPI } from '@/lib/api';
import { setAuthCookie, removeAuthCookie } from '@/lib/cookies';
import { LoginCredentials } from '@/types/auth';

export async function loginAction(formData: FormData) {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password) {
    return { error: 'Username and password are required' };
  }

  try {
    const credentials: LoginCredentials = { username, password };
    const response = await authAPI.login(credentials);
    
    // Set the auth cookie
    if (!response.key && !response.token) {
      return { error: 'No authentication token received from server' };
    }
    await setAuthCookie(response.key || response.token!);
    
    return { success: true };
  } catch (error: unknown) {
    return { 
      error: (error as Error).message || 'Login failed. Please check your credentials and try again.' 
    };
  }
}

export async function logoutAction() {
  await removeAuthCookie();
  redirect('/login');
}