import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { loginSchema } from '../../schemas/auth.schema';
import { authService } from '../../services/api';
import { setUser } from '../../redux/authSlice';
import { useToast } from '../../components/Toast/Toast';
import Input from '../../components/Input/Input';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import './Auth.css';

export const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toastSuccess, toastError } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const response = await authService.login(data);
      dispatch(setUser(response.data.user));
      toastSuccess(response.message || 'Logged in successfully!');
      navigate('/dashboard');
    } catch (err) {
      toastError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-theme-toggle">
        <ThemeToggle />
      </div>
      
      <div className="auth-card">
        <div className="auth-header">
          <h2 className="auth-title">Welcome Back</h2>
          <p className="auth-subtitle">Access your notes workspace securely</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <Input
            label="Email Address"
            type="email"
            placeholder="john@example.com"
            error={errors.email}
            {...register('email')}
            disabled={isSubmitting}
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password}
            {...register('password')}
            disabled={isSubmitting}
          />

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem', height: '48px' }} disabled={isSubmitting}>
            {isSubmitting ? <span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}></span> : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/register">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
