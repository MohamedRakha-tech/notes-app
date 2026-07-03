import React, { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { authService } from '../../services/api';
import { updateAvatarSuccess } from '../../redux/authSlice';
import { useToast } from '../../components/Toast/Toast';
import './Profile.css';

export const Profile = () => {
  const dispatch = useDispatch();
  const { toastSuccess, toastError } = useToast();
  const { user } = useSelector((state) => state.auth);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type (image only)
    if (!file.type.startsWith('image/')) {
      toastError('Please upload an image file (PNG, JPG, WEBP).');
      return;
    }

    // Validate size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toastError('Image size must be smaller than 2MB.');
      return;
    }

    const formData = new FormData();
    formData.append('avatar', file);

    setIsUploading(true);
    try {
      const response = await authService.uploadAvatar(formData);
      const userWithNewAvatar = response.data.user;
      dispatch(updateAvatarSuccess(userWithNewAvatar.avatar));
      toastSuccess('Profile picture updated successfully!');
    } catch (err) {
      toastError(err.message || 'Failed to upload profile picture.');
    } finally {
      setIsUploading(false);
    }
  };

  const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';
  const avatarUrl = user?.avatar ? `${API_BASE}${user.avatar}` : null;
  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }) : 'N/A';

  return (
    <div className="profile-container animate-fade-in">
      <div className="profile-header-meta">
        <h2>My Account</h2>
        <p className="subtitle">Manage your profile information and account details</p>
      </div>

      <div className="profile-grid">
        {/* Left Column: Avatar Uploader */}
        <div className="card profile-avatar-card">
          <div className="avatar-uploader-wrapper">
            <div className={`avatar-preview-circle ${isUploading ? 'uploading' : ''}`} onClick={handleAvatarClick} title="Click to upload new avatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt={user?.name} className="profile-main-avatar" />
              ) : (
                <div className="profile-main-avatar-placeholder">{getInitials(user?.name)}</div>
              )}
              <div className="avatar-upload-overlay">
                <span className="overlay-text">{isUploading ? 'Uploading...' : 'Change Photo'}</span>
              </div>
            </div>
            
            {/* Hidden Input File */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'none' }}
            />
            
            <button className="btn btn-secondary btn-sm" onClick={handleAvatarClick} disabled={isUploading} style={{ marginTop: '1.25rem' }}>
              {isUploading ? 'Uploading...' : 'Upload Image'}
            </button>
            <p className="upload-tip">Supports PNG, JPG, or WEBP. Max 2MB.</p>
          </div>
        </div>

        {/* Right Column: User Details */}
        <div className="card profile-details-card">
          <h3>Personal Details</h3>
          <div className="details-fields-list">
            <div className="detail-item">
              <span className="item-label">Full Name</span>
              <span className="item-value">{user?.name || 'N/A'}</span>
            </div>

            <div className="detail-item">
              <span className="item-label">Email Address</span>
              <span className="item-value">{user?.email || 'N/A'}</span>
            </div>

            <div className="detail-item">
              <span className="item-label">Account Created</span>
              <span className="item-value">{joinDate}</span>
            </div>

            <div className="detail-item">
              <span className="item-label">System Identity</span>
              <span className="item-value text-code">{user?._id || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
