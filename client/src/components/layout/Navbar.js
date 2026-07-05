import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { FiShoppingBag, FiUser, FiLogOut, FiMenu, FiX, FiActivity } from 'react-icons/fi';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { getCartCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileOpen(false);
  };

  const toggleMobile = () => setMobileOpen(!mobileOpen);

  return (
    <nav className={styles.navbar}>
      <div className={`${styles.navContainer} container`}>
        {/* Brand Logo */}
        <Link to="/" className={styles.logo} onClick={() => setMobileOpen(false)}>
          Your<span>Fits</span>
        </Link>

        {/* Desktop Links */}
        <div className={styles.navLinks}>
          <Link to="/catalog" className={styles.navLink}>Shop Catalog</Link>
          {user && user.role !== 'admin' && (
            <>
              <Link to="/orders" className={styles.navLink}>My Orders</Link>
              <Link to="/profile" className={styles.navLink}>Profile</Link>
            </>
          )}
          {user && user.role === 'admin' && (
            <Link to="/admin" className={`${styles.navLink} ${styles.adminBtn}`}>
              <FiActivity /> Admin Dashboard
            </Link>
          )}
        </div>

        {/* User Operations / Icons */}
        <div className={styles.navActions}>
          {user ? (
            <>
              {user.role !== 'admin' && (
                <Link to="/cart" className={styles.cartIcon} aria-label="View Shopping Cart">
                  <FiShoppingBag />
                  {getCartCount() > 0 && <span className={styles.badge}>{getCartCount()}</span>}
                </Link>
              )}
              <span className={styles.userName}>
                <FiUser /> {user.name.split(' ')[0]}
              </span>
              <button onClick={handleLogout} className={styles.logoutBtn} aria-label="Log Out">
                <FiLogOut />
              </button>
            </>
          ) : (
            <div className={styles.authActions}>
              <Link to="/login" className={`${styles.btnLink} btn btn-secondary btn-sm`}>Log In</Link>
              <Link to="/register" className={`${styles.btnLink} btn btn-primary btn-sm`}>Sign Up</Link>
            </div>
          )}

          {/* Mobile Hamburguer */}
          <button className={styles.mobileToggle} onClick={toggleMobile} aria-label="Toggle navigation menu">
            {mobileOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileOpen && (
        <div className={`${styles.mobileMenu} fade-in`}>
          <Link to="/catalog" onClick={toggleMobile}>Shop Catalog</Link>
          {user && user.role !== 'admin' && (
            <>
              <Link to="/orders" onClick={toggleMobile}>My Orders</Link>
              <Link to="/profile" onClick={toggleMobile}>Profile</Link>
              <Link to="/cart" onClick={toggleMobile}>Shopping Cart ({getCartCount()})</Link>
            </>
          )}
          {user && user.role === 'admin' && (
            <Link to="/admin" onClick={toggleMobile}>Admin Dashboard</Link>
          )}
          {user ? (
            <button onClick={handleLogout} className={styles.mobileLogoutBtn}>
              <FiLogOut /> Log Out
            </button>
          ) : (
            <div className={styles.mobileAuth}>
              <Link to="/login" onClick={toggleMobile} className="btn btn-secondary">Log In</Link>
              <Link to="/register" onClick={toggleMobile} className="btn btn-primary">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
