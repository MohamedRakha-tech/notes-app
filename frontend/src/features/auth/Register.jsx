import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { registerSchema } from '../../schemas/auth.schema';
import { authService } from '../../services/api';
import { useToast } from '../../components/Toast/Toast';
import Input from '../../components/Input/Input';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import './Auth.css';

export const Register = () => {
  const navigate = useNavigate();
  const { toastSuccess, toastError } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const response = await authService.register(data);
      // Registration successful, redirect to Login screen
      toastSuccess(response.message || 'Account registered successfully! Please sign in.');
      navigate('/login');
    } catch (err) {
      toastError(err.message || 'Registration failed. Email might already be in use.');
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
          <h2 className="auth-title">Get Started</h2>
          <p className="auth-subtitle">Create a clean account for your notes workspace</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <Input
            label="Full Name"
            type="text"
            placeholder="John Doe"
            error={errors.name}
            {...register('name')}
            disabled={isSubmitting}
          />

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
            {isSubmitting ? <span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}></span> : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
