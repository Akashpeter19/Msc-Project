import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useUser } from './context/UserContext';

const PrivateRoute = () => {
  const { user } = useUser();
  const location = useLocation();

  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location }} replace />;
};

export default PrivateRoute;
