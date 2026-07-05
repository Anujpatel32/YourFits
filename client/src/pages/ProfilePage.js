import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import styles from './ProfilePage.module.css';
import { FiUser, FiLock, FiSettings } from 'react-icons/fi';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();

  // Profile fields state
  const [name, setName] = useState(user?.name || '');
  const [theme, setTheme] = useState(user?.preferences?.theme || 'dark');
  const [emails, setEmails] = useState(user?.preferences?.receive_emails !== false);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status flags
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [passwordErr, setPasswordErr] = useState('');

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setProfileLoading(true);

    const preferences = { theme, receive_emails: emails };
    const res = await updateProfile(name, preferences);
    setProfileLoading(false);

    if (res.success) {
      setProfileMsg('Your profile has been updated successfully!');
      setTimeout(() => setProfileMsg(''), 4000);
    } else {
      setProfileErr(res.message);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    setPasswordErr('');

    if (newPassword.length < 6) {
      return setPasswordErr('New password must be at least 6 characters long.');
    }

    if (newPassword !== confirmPassword) {
      return setPasswordErr('Confirm password does not match.');
    }

    setPasswordLoading(true);
    try {
      await API.put('/users/password', { currentPassword, newPassword });
      setPasswordMsg('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordMsg(''), 4000);
    } catch (err) {
      setPasswordErr(err.response?.data?.message || 'Error updating password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className={`${styles.profilePage} container fade-in`}>
      <h1>My Account Profile</h1>

      <div className={styles.profileLayout}>
        {/* Left Card: Update Details */}
        <div className={`${styles.profileCard} glass-panel`}>
          <h2><FiUser /> General Information</h2>

          {profileMsg && <div className={styles.successAlert}>{profileMsg}</div>}
          {profileErr && <div className={styles.errorAlert}>{profileErr}</div>}

          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address (Registered)</label>
              <input
                id="email"
                type="email"
                className="form-input"
                value={user?.email || ''}
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <h3 className={styles.prefTitle}><FiSettings /> Preferences</h3>
            
            <div className="form-group">
              <label className="form-label" htmlFor="themeSelect">UI Theme Preferred</label>
              <select
                id="themeSelect"
                className="form-input"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
              >
                <option value="dark">Dark Theme (Recommended)</option>
                <option value="light">Light Theme</option>
              </select>
            </div>

            <div className={styles.checkboxGroup}>
              <input
                type="checkbox"
                id="emails"
                checked={emails}
                onChange={(e) => setEmails(e.target.checked)}
              />
              <label htmlFor="emails">I want to receive order updates and news via email.</label>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={profileLoading}
              style={{ width: '100%', marginTop: '16px' }}
            >
              {profileLoading ? 'Saving...' : 'Update Settings'}
            </button>
          </form>
        </div>

        {/* Right Card: Security / Password Change */}
        <div className={`${styles.profileCard} glass-panel`}>
          <h2><FiLock /> Authentication & Security</h2>

          {passwordMsg && <div className={styles.successAlert}>{passwordMsg}</div>}
          {passwordErr && <div className={styles.errorAlert}>{passwordErr}</div>}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="currPass">Current Password</label>
              <input
                id="currPass"
                type="password"
                className="form-input"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="newPass">New Password</label>
              <input
                id="newPass"
                type="password"
                className="form-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confPass">Confirm New Password</label>
              <input
                id="confPass"
                type="password"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              disabled={passwordLoading}
              style={{ width: '100%', marginTop: '16px' }}
            >
              {passwordLoading ? 'Updating Password...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
