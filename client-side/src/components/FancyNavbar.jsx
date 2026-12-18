import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FileEdit,
  Gift,
  Home,
  Leaf,
  LogIn,
  LogOut,
  Menu,
  Search,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import '../styles/FancyNavbar.css';

const FancyNavbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const isAuthenticated = Boolean(localStorage.getItem('token'));

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
    closeMenu();
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes('reward') || q.includes('badge') || q.includes('co2')) {
      navigate('/rewards');
    } else if (q.includes('profile') || q.includes('account')) {
      navigate('/profile');
    } else if (q.includes('report') || q.includes('upload') || q.includes('waste')) {
      navigate('/report');
    } else {
      navigate('/');
    }
    setSearchQuery('');
    closeMenu();
  };

  return (
    <header className="fancy-navbar">
      <div className="fancy-navbar-inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          <span className="logo-mark">
            <Leaf size={18} />
          </span>
          <span>eWasteCare</span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className={`nav-right ${menuOpen ? 'open' : ''}`}>
          <ul className="nav-links">
            <li>
              <NavLink to="/" end className="nav-link" onClick={closeMenu}>
                <Home size={16} /> Home
              </NavLink>
            </li>
            {!isAuthenticated ? (
              <>
                <li>
                  <NavLink to="/login" className="nav-link" onClick={closeMenu}>
                    <LogIn size={16} /> Login
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/register"
                    className="nav-link nav-link-cta"
                    onClick={closeMenu}
                  >
                    <UserPlus size={16} /> Sign Up
                  </NavLink>
                </li>
              </>
            ) : (
              <>
                <li>
                  <NavLink
                    to="/report"
                    className="nav-link nav-link-cta"
                    onClick={closeMenu}
                  >
                    <FileEdit size={16} /> Report
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/rewards" className="nav-link" onClick={closeMenu}>
                    <Gift size={16} /> Rewards
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                    <User size={16} /> Profile
                  </NavLink>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="nav-link nav-link-logout"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </li>
              </>
            )}
          </ul>

          <form className="search-bar" onSubmit={handleSearchSubmit}>
            <Search size={15} className="search-icon" />
            <input
              type="search"
              placeholder="Jump to page..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        </div>
      </div>
    </header>
  );
};

export default FancyNavbar;
