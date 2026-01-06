import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './Navbar';
import Signup from './Signup';
import Login from './Login';
import Home from './Home';
import Form from './Form';
import BirdMap from './BirdMap';
import Explore from './Explore';
import Dashboard from './Dashboard';
import Profile from './Profile';
import NewsFeed from './NewsFeed';
import AdminDashboard from './AdminDashboard';
import ProtectedRoute from './ProtectedRoute'; 
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';
import { AuthProvider } from './AuthContext';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/home" element={<Home />} />
          <Route path="/birdmap" element={<BirdMap />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/form" element={<Form />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/news-feed" element={<NewsFeed />} />
          {/* Protect the AdminDashboard route */}
          <Route path="/admin-dashboard" element={
            <ProtectedRoute requiredRole="superadmin">
              <AdminDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
