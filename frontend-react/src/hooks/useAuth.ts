import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiService } from '../services/api';
import { User, LoginFormData, RegisterFormData, AuthResponse } from '../types';
import toast from 'react-hot-toast';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  const queryClient = useQueryClient();

  // Initialize auth state from localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } else {
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  }, []);

  // Login mutation
  const loginMutation = useMutation(
    (data: LoginFormData) => apiService.login(data),
    {
      onSuccess: (response: AuthResponse) => {
        if (response.success && response.data) {
          const { user, token } = response.data;
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          setAuthState({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
          toast.success('Login successful!');
          queryClient.invalidateQueries('posts');
        }
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Login failed';
        toast.error(message);
      },
    }
  );

  // Register mutation
  const registerMutation = useMutation(
    (data: RegisterFormData) => apiService.register(data),
    {
      onSuccess: (response: AuthResponse) => {
        if (response.success && response.data) {
          const { user, token } = response.data;
          localStorage.setItem('token', token);
          localStorage.setItem('user', JSON.stringify(user));
          setAuthState({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
          toast.success('Registration successful!');
          queryClient.invalidateQueries('posts');
        }
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Registration failed';
        toast.error(message);
      },
    }
  );

  // Logout mutation
  const logoutMutation = useMutation(
    () => apiService.logout(),
    {
      onSuccess: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        queryClient.clear();
        toast.success('Logged out successfully!');
      },
      onError: (error: any) => {
        // Even if logout fails on server, clear local state
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        queryClient.clear();
        toast.success('Logged out successfully!');
      },
    }
  );

  // Get current user query
  const { data: currentUser, refetch: refetchUser } = useQuery(
    'currentUser',
    () => apiService.getMe(),
    {
      enabled: authState.isAuthenticated,
      onSuccess: (response: AuthResponse) => {
        if (response.success && response.data) {
          const user = response.data.user;
          localStorage.setItem('user', JSON.stringify(user));
          setAuthState(prev => ({
            ...prev,
            user,
          }));
        }
      },
      onError: () => {
        // If getting current user fails, user might be logged out
        logout();
      },
    }
  );

  const login = useCallback((data: LoginFormData) => {
    return loginMutation.mutateAsync(data);
  }, [loginMutation]);

  const register = useCallback((data: RegisterFormData) => {
    return registerMutation.mutateAsync(data);
  }, [registerMutation]);

  const logout = useCallback(() => {
    return logoutMutation.mutateAsync();
  }, [logoutMutation]);

  return {
    ...authState,
    login,
    register,
    logout,
    isLoading: authState.isLoading || loginMutation.isLoading || registerMutation.isLoading || logoutMutation.isLoading,
    refetchUser,
  };
};
