import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/api';
import { clearUser } from '../../redux/authSlice';
import { useToast } from '../Toast/Toast';
import './Layout.css';

export const Header = ({ onToggleSidebar }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toastSuccess, toastError } = useToast();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      await authService.logout();
      dispatch(clearUser());
      toastSuccess('Successfully logged out!');
      navigate('/login');
    } catch (err) {
      toastError(err.message || 'Logout failed.');
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';
  const avatarUrl = user?.avatar ? `${API_BASE}${user.avatar}` : null;

  return (
    <header className="header glass">
      <div className="header-left">
        <button className="sidebar-toggle-btn" onClick={onToggleSidebar} aria-label="Toggle Sidebar">
          {/* Hamburger Menu Icon */}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="toggle-menu-icon">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
          </svg>
        </button>
        <span className="header-welcome">Hello, {user?.name || 'User'} 👋</span>
      </div>

      <div className="header-right">
        <div className="header-profile" onClick={() => navigate('/profile')} title="View Profile">
          {avatarUrl ? (
            <img src={avatarUrl} alt={user.name} className="header-avatar" />
          ) : (
            <div className="header-avatar-placeholder">{getInitials(user?.name)}</div>
          )}
          <span className="header-username">{user?.name}</span>
        </div>

        <button className="logout-btn btn-secondary" onClick={handleLogout} title="Log Out">
          {/* Logout Icon */}
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="logout-icon">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
