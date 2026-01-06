import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
    const { user } = useContext(AuthContext);

    if (!user || user.role !== requiredRole) {
        // Redirect user to Home page or login page if not authorized
        return <Navigate to="/" />;
    }

    return children;
}

export default ProtectedRoute;
