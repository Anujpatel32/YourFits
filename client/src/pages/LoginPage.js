import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './AuthPages.module.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/');
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className={`${styles.authPage} fade-in`}>
      <div className={`${styles.authCard} glass-panel`}>
        <div className={styles.authHeader}>
          <h2>Welcome Back</h2>
          <p>Login to your YourFits customer account</p>
        </div>

        {errorMsg && (
          <div className={styles.errorAlert}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.authForm}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '10px' }}
          >
            {loading ? 'Logging In...' : 'Log In'}
          </button>
        </form>

        <div className={styles.authFooter}>
          <p>New to YourFits? <Link to="/register">Create an account</Link></p>
          <div className={styles.demoCredentials}>
            <p><strong>Demo Admin:</strong> admin@yourfits.com / Admin@123</p>
            <p><strong>Demo Customer:</strong> customer@yourfits.com / Customer@123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
