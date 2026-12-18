import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { CheckCircle2, Leaf, UserPlus } from 'lucide-react';
import 'react-toastify/dist/ReactToastify.css';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import api from '../api/client';
import '../styles/Register.css';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    phone: '',
    location: '',
    profileImage: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEmailBlur = () => {
    if (formData.email && !validateEmail(formData.email)) {
      toast.error('Invalid email address!', { theme: 'colored' });
    }
  };

  const handlePhoneChange = (value) => {
    setFormData((prev) => ({ ...prev, phone: value }));
  };

  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    if (!formData.username.trim() || formData.username.trim().length < 2) {
      toast.error('Username must be at least 2 characters.', { theme: 'colored' });
      return;
    }
    if (!validateEmail(formData.email)) {
      toast.error('Invalid email address!', { theme: 'colored' });
      return;
    }
    if (formData.phone && formData.phone.length < 10) {
      toast.error('Invalid phone number!', { theme: 'colored' });
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      toast.error('Password must be at least 6 characters.', { theme: 'colored' });
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/api/auth/signup', {
        ...formData,
        username: formData.username.trim(),
      });
      toast.success('Registration successful! Please log in.', { theme: 'colored' });
      setFormData({
        username: '',
        password: '',
        email: '',
        phone: '',
        location: '',
        profileImage: '',
      });
      navigate('/login');
    } catch (error) {
      const detail = error.response?.data?.detail || 'Registration failed! Please try again.';
      toast.error(detail, { theme: 'colored' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell register-shell">
        <aside className="auth-aside">
          <div>
            <span className="auth-aside-badge">
              <Leaf size={14} /> Join eWasteCare
            </span>
            <h3>Make every discarded device count.</h3>
            <p>
              Create an account to photograph e-waste, schedule responsible recycling,
              and earn impact badges.
            </p>
          </div>
          <ul className="auth-aside-list">
            <li>
              <CheckCircle2 size={17} /> Fast 30-second signup
            </li>
            <li>
              <CheckCircle2 size={17} /> Personal CO₂ &amp; pickup dashboard
            </li>
            <li>
              <CheckCircle2 size={17} /> Secure JWT-protected account
            </li>
          </ul>
        </aside>

        <form className="auth-card" onSubmit={handleRegister}>
          <div className="auth-card-header">
            <h2>Create Your Profile</h2>
            <p>Fill in your details to get started.</p>
          </div>

          <div className="register-avatar-row">
            <img
              src={formData.profileImage || 'https://i.pravatar.cc/150'}
              alt="Preview"
            />
            <div className="ew-field" style={{ flex: 1 }}>
              <label className="ew-label" htmlFor="reg-avatar">
                Profile Image URL (optional)
              </label>
              <input
                id="reg-avatar"
                className="ew-input"
                type="text"
                name="profileImage"
                placeholder="https://..."
                value={formData.profileImage}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="register-grid">
            <div className="ew-field">
              <label className="ew-label" htmlFor="reg-username">
                Username
              </label>
              <input
                id="reg-username"
                className="ew-input"
                type="text"
                name="username"
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>

            <div className="ew-field">
              <label className="ew-label" htmlFor="reg-email">
                Email Address
              </label>
              <input
                id="reg-email"
                className="ew-input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleEmailBlur}
              />
            </div>
          </div>

          <div className="register-grid">
            <div className="ew-field register-phone-field">
              <label className="ew-label">Phone Number</label>
              <PhoneInput
                country={'in'}
                value={formData.phone}
                onChange={handlePhoneChange}
              />
            </div>

            <div className="ew-field">
              <label className="ew-label" htmlFor="reg-location">
                City / Location
              </label>
              <input
                id="reg-location"
                className="ew-input"
                type="text"
                name="location"
                placeholder="e.g. Chennai"
                value={formData.location}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="ew-field">
            <label className="ew-label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
              className="ew-input"
              type="password"
              name="password"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <button
            className="ew-btn ew-btn-primary"
            type="submit"
            disabled={submitting}
            style={{ width: '100%', marginTop: '0.25rem' }}
          >
            <UserPlus size={17} />
            {submitting ? 'Registering...' : 'Register'}
          </button>

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
