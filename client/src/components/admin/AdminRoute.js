import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminRoute = ({ children }) => {
  const { user } = useAuth();

  if (!user || user.role !== 'admin') {
    // Redirect non-admin users to homepage or login
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;
