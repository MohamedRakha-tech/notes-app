import React, { useEffect } from 'react';
import { Routes, Route, Navigate, BrowserRouter } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { authService } from './services/api';
import { setUser, clearUser } from './redux/authSlice';
import { initTheme } from './redux/themeSlice';
import ToastProvider from './components/Toast/Toast';
import Loader from './components/Loader/Loader';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import Layout from './components/Layout/Layout';
import Landing from './features/landing/Landing';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import Dashboard from './features/dashboard/Dashboard';
import NotesList from './features/notes/NotesList';
import Profile from './features/profile/Profile';

// Smart Catch-all route component to redirect dynamically based on authentication
const WildcardRoute = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return <Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />;
};

export const App = () => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.auth);

  // Initialize theme and verify session check on load
  useEffect(() => {
    // 1. Mount CSS variables theme
    dispatch(initTheme());

    // 2. Perform background check on session cookie
    const verifySession = async () => {
      try {
        const response = await authService.getMe();
        if (response?.success && response?.data?.user) {
          dispatch(setUser(response.data.user));
        } else {
          dispatch(clearUser());
        }
      } catch (err) {
        // Clear user session if request fails or cookie expired
        dispatch(clearUser());
      }
    };

    verifySession();
  }, [dispatch]);

  if (isLoading) {
    return <Loader fullScreen={true} message="Authenticating Smart Workspace..." />;
  }

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<Landing />} />

          {/* Public Auth Routes (Accessible only when LOGGED OUT) */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Protected Routes (Accessible only when LOGGED IN) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/workspace" element={<NotesList />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>

          {/* Fallback Catch-all Route */}
          <Route path="*" element={<WildcardRoute />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
};

export default App;
