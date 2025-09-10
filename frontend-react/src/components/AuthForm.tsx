import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Link,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { LoginFormData, RegisterFormData } from '../types';
import { useAuth } from '../hooks/useAuth';

interface AuthFormProps {
  mode: 'login' | 'register';
  onModeChange: (mode: 'login' | 'register') => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ mode, onModeChange }) => {
  const { login, register, isLoading } = useAuth();
  const [error, setError] = useState<string>('');

  const {
    control: loginControl,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors, isValid: isLoginValid },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onChange',
  });

  const {
    control: registerControl,
    handleSubmit: handleRegisterSubmit,
    formState: { errors: registerErrors, isValid: isRegisterValid },
    watch,
  } = useForm<RegisterFormData>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const watchPassword = watch('password');

  const handleLogin = async (data: LoginFormData) => {
    try {
      setError('');
      await login(data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Login failed');
    }
  };

  const handleRegister = async (data: RegisterFormData) => {
    try {
      setError('');
      await register(data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 400, mx: 'auto', mt: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom align="center">
        EnergeX
      </Typography>
      <Typography variant="subtitle1" align="center" color="text.secondary" gutterBottom>
        {mode === 'login' ? 'Sign in to your account' : 'Create a new account'}
      </Typography>

      <Tabs
        value={mode}
        onChange={(_, newValue) => onModeChange(newValue)}
        centered
        sx={{ mb: 3 }}
      >
        <Tab label="Login" value="login" />
        <Tab label="Register" value="register" />
      </Tabs>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {mode === 'login' ? (
        <Box component="form" onSubmit={handleLoginSubmit(handleLogin)}>
          <Controller
            name="email"
            control={loginControl}
            rules={{
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Email"
                type="email"
                variant="outlined"
                margin="normal"
                error={!!loginErrors.email}
                helperText={loginErrors.email?.message}
                disabled={isLoading}
              />
            )}
          />

          <Controller
            name="password"
            control={loginControl}
            rules={{
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters long',
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Password"
                type="password"
                variant="outlined"
                margin="normal"
                error={!!loginErrors.password}
                helperText={loginErrors.password?.message}
                disabled={isLoading}
              />
            )}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={!isLoginValid || isLoading}
            sx={{ mt: 3, mb: 2 }}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Sign In'}
          </Button>
        </Box>
      ) : (
        <Box component="form" onSubmit={handleRegisterSubmit(handleRegister)}>
          <Controller
            name="name"
            control={registerControl}
            rules={{
              required: 'Name is required',
              minLength: {
                value: 2,
                message: 'Name must be at least 2 characters long',
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Full Name"
                variant="outlined"
                margin="normal"
                error={!!registerErrors.name}
                helperText={registerErrors.name?.message}
                disabled={isLoading}
              />
            )}
          />

          <Controller
            name="email"
            control={registerControl}
            rules={{
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Email"
                type="email"
                variant="outlined"
                margin="normal"
                error={!!registerErrors.email}
                helperText={registerErrors.email?.message}
                disabled={isLoading}
              />
            )}
          />

          <Controller
            name="password"
            control={registerControl}
            rules={{
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters long',
              },
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Password"
                type="password"
                variant="outlined"
                margin="normal"
                error={!!registerErrors.password}
                helperText={registerErrors.password?.message}
                disabled={isLoading}
              />
            )}
          />

          <Controller
            name="confirmPassword"
            control={registerControl}
            rules={{
              required: 'Please confirm your password',
              validate: (value) =>
                value === watchPassword || 'Passwords do not match',
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Confirm Password"
                type="password"
                variant="outlined"
                margin="normal"
                error={!!registerErrors.confirmPassword}
                helperText={registerErrors.confirmPassword?.message}
                disabled={isLoading}
              />
            )}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={!isRegisterValid || isLoading}
            sx={{ mt: 3, mb: 2 }}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Sign Up'}
          </Button>
        </Box>
      )}

      <Box textAlign="center">
        <Typography variant="body2" color="text.secondary">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <Link
            component="button"
            variant="body2"
            onClick={() => onModeChange(mode === 'login' ? 'register' : 'login')}
            sx={{ textDecoration: 'none' }}
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </Link>
        </Typography>
      </Box>
    </Paper>
  );
};
