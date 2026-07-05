import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={`${styles.footerContainer} container`}>
        <div className={styles.footerGrid}>
          {/* Brand Col */}
          <div className={styles.brandCol}>
            <Link to="/" className={styles.logo}>
              Your<span>Fits</span>
            </Link>
            <p className={styles.description}>
              Elevating your style with curated premium clothing collections. Experience comfort, styling excellence, and tailored fits.
            </p>
          </div>

          {/* Quick Links Col */}
          <div className={styles.linksCol}>
            <h3>Shop Collections</h3>
            <ul>
              <li><Link to="/catalog?category=1">Men's Apparel</Link></li>
              <li><Link to="/catalog?category=2">Women's Wear</Link></li>
              <li><Link to="/catalog?category=3">Accessories</Link></li>
              <li><Link to="/catalog">All Products</Link></li>
            </ul>
          </div>

          {/* Customer Service Col */}
          <div className={styles.linksCol}>
            <h3>Customer Service</h3>
            <ul>
              <li><Link to="/profile">My Account</Link></li>
              <li><Link to="/orders">Order Tracking</Link></li>
              <li><Link to="/">Terms & Conditions</Link></li>
              <li><Link to="/">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contacts Col */}
          <div className={styles.linksCol}>
            <h3>Contact Us</h3>
            <p className={styles.contactItem}>Email: support@yourfits.com</p>
            <p className={styles.contactItem}>Phone: +1 (555) YOURFITS</p>
            <p className={styles.contactItem}>Address: 100 Style Blvd, Fashion City</p>
          </div>
        </div>

        <div className={styles.copyright}>
          <p>&copy; {new Date().getFullYear()} YourFits Inc. All rights reserved. Premium Clothing E-Commerce.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
