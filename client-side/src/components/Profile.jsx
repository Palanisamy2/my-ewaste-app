import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import {
  CheckCircle2,
  Clock,
  Edit3,
  KeyRound,
  Leaf,
  LogOut,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import api from '../api/client';
import '../styles/Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [reports, setReports] = useState([]);
  const [rewards, setRewards] = useState({
    total_reports: 0,
    completed_pickups: 0,
    pending_reports: 0,
    total_co2_saved_kg: 0,
  });

  const [editingProfile, setEditingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [profileForm, setProfileForm] = useState({
    username: '',
    email: '',
    phone: '',
    location: '',
    profile_image: '',
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
  });

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  const loadProfileData = async () => {
    if (!token || !userId) return;
    try {
      const [meRes, rewardsRes, reportsRes] = await Promise.all([
        api.get('/api/auth/me'),
        api.get('/api/rewards/me'),
        api.get(`/api/reports/profile/${userId}`),
      ]);
      setUser(meRes.data);
      setProfileForm({
        username: meRes.data.username || '',
        email: meRes.data.email || '',
        phone: meRes.data.phone || '',
        location: meRes.data.location || '',
        profile_image: meRes.data.profile_image || '',
      });
      setRewards(rewardsRes.data);
      setReports(reportsRes.data);
    } catch (error) {
      console.error('Error fetching profile data:', error);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/api/auth/me', profileForm);
      setUser(res.data);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('email', res.data.email);
      setEditingProfile(false);
      toast.success('Profile updated!', { theme: 'colored' });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update profile', { theme: 'colored' });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/auth/change-password', passwordForm);
      setPasswordForm({ current_password: '', new_password: '' });
      setChangingPassword(false);
      toast.success('Password changed successfully!', { theme: 'colored' });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to change password', { theme: 'colored' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
    toast.info('Logged out', { theme: 'colored' });
    navigate('/login');
  };

  if (!token) {
    return (
      <div className="ew-page profile-page">
        <div className="ew-card profile-auth-prompt">
          <h2>Profile</h2>
          <p style={{ color: 'var(--ew-ink-muted)', marginBottom: '1.25rem' }}>
            Please log in to view your profile and e-waste reports.
          </p>
          <button className="ew-btn ew-btn-primary" onClick={() => navigate('/login')}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="ew-page profile-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="ew-container profile-stack">
        <div className="ew-card profile-hero-card">
          <div className="profile-identity">
            <img
              src={user?.profile_image || 'https://i.pravatar.cc/150?u=profile'}
              alt="Profile"
              className="profile-pic"
            />
            <div className="profile-meta">
              <h1>
                {user?.username || 'Member'}
                <span className="ew-pill ew-pill-success">{user?.role || 'user'}</span>
              </h1>
              <div className="profile-meta-list">
                <span className="profile-meta-item">
                  <Mail size={15} /> {user?.email || '—'}
                </span>
                <span className="profile-meta-item">
                  <Phone size={15} /> {user?.phone || '—'}
                </span>
                <span className="profile-meta-item">
                  <MapPin size={15} /> {user?.location || '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="ew-btn ew-btn-secondary"
              onClick={() => {
                setEditingProfile((prev) => !prev);
                setChangingPassword(false);
              }}
            >
              <Edit3 size={15} /> Edit Profile
            </button>
            <button
              type="button"
              className="ew-btn ew-btn-secondary"
              onClick={() => {
                setChangingPassword((prev) => !prev);
                setEditingProfile(false);
              }}
            >
              <KeyRound size={15} /> Change Password
            </button>
            <button
              type="button"
              className="ew-btn ew-btn-primary"
              onClick={() => navigate('/report')}
            >
              <PlusCircle size={15} /> Submit New Report
            </button>
            <button type="button" className="ew-btn ew-btn-danger" onClick={handleLogout}>
              <LogOut size={15} /> Logout
            </button>
          </div>
        </div>

        <div className="profile-kpi-grid">
          <div className="profile-kpi-card">
            <div className="profile-kpi-label">
              <Trash2 size={16} /> Reports Submitted
            </div>
            <div className="profile-kpi-value">{rewards.total_reports}</div>
          </div>
          <div className="profile-kpi-card">
            <div className="profile-kpi-label">
              <CheckCircle2 size={16} /> Pickups Completed
            </div>
            <div className="profile-kpi-value">{rewards.completed_pickups}</div>
          </div>
          <div className="profile-kpi-card">
            <div className="profile-kpi-label">
              <Clock size={16} /> Pending / Scheduled
            </div>
            <div className="profile-kpi-value">{rewards.pending_reports}</div>
          </div>
          <div className="profile-kpi-card">
            <div className="profile-kpi-label">
              <Leaf size={16} /> Total CO₂ Saved
            </div>
            <div className="profile-kpi-value">{rewards.total_co2_saved_kg.toFixed(2)} kg</div>
          </div>
        </div>

        {editingProfile && (
          <form className="ew-card" onSubmit={handleSaveProfile}>
            <h3 style={{ marginBottom: '1rem' }}>Edit Profile</h3>
            <div className="profile-form-grid">
              <div className="ew-field">
                <label className="ew-label">Username</label>
                <input
                  className="ew-input"
                  type="text"
                  value={profileForm.username}
                  onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                />
              </div>
              <div className="ew-field">
                <label className="ew-label">Email</label>
                <input
                  className="ew-input"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                />
              </div>
              <div className="ew-field">
                <label className="ew-label">Phone</label>
                <input
                  className="ew-input"
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                />
              </div>
              <div className="ew-field">
                <label className="ew-label">Location</label>
                <input
                  className="ew-input"
                  type="text"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1rem' }}>
              <button type="submit" className="ew-btn ew-btn-primary">
                Save Changes
              </button>
              <button
                type="button"
                className="ew-btn ew-btn-secondary"
                onClick={() => setEditingProfile(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {changingPassword && (
          <form className="ew-card" onSubmit={handleChangePassword}>
            <h3 style={{ marginBottom: '1rem' }}>Change Password</h3>
            <div className="profile-form-grid">
              <div className="ew-field">
                <label className="ew-label">Current Password</label>
                <input
                  className="ew-input"
                  type="password"
                  value={passwordForm.current_password}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, current_password: e.target.value })
                  }
                  required
                />
              </div>
              <div className="ew-field">
                <label className="ew-label">New Password (min 6 chars)</label>
                <input
                  className="ew-input"
                  type="password"
                  value={passwordForm.new_password}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, new_password: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1rem' }}>
              <button type="submit" className="ew-btn ew-btn-primary">
                Update Password
              </button>
              <button
                type="button"
                className="ew-btn ew-btn-secondary"
                onClick={() => setChangingPassword(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="ew-card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Recent Reports</h2>
          {reports.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--ew-ink-muted)' }}>
              No reports submitted yet. Click &ldquo;Submit New Report&rdquo; to log your first
              e-waste item.
            </p>
          ) : (
            <div className="profile-reports-list">
              {reports.slice(0, 8).map((r) => (
                <div key={r.id} className="profile-report-row">
                  <div className="profile-report-main">
                    <strong>{r.prediction || 'E-Waste Item'}</strong>
                    <span>{r.location}</span>
                  </div>
                  <div className="profile-report-right">
                    <span style={{ fontSize: '0.86rem', color: 'var(--ew-ink-muted)' }}>
                      {Number(r.co2_saved_kg || 0).toFixed(2)} kg CO₂
                    </span>
                    <span className={`ew-pill ew-pill-${r.status || 'pending'}`}>
                      {r.status || 'pending'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;
