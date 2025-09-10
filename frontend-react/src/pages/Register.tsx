import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { AuthForm } from '../components/AuthForm';
import { useNavigate } from 'react-router-dom';

export const Register: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('register');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleModeChange = (newMode: 'login' | 'register') => {
    setMode(newMode);
  };

  return <AuthForm mode={mode} onModeChange={handleModeChange} />;
};
