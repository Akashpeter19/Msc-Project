// src/Login.jsx
import React, { useState,useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from './AuthContext'; 

function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { user, setUser } = useContext(AuthContext);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('http://localhost:3004/login', { identifier, password })
  .then(result => {
    if (result.data.success) {
      if (result.data.user && result.data.user.firstName && result.data.user.lastName && result.data.user.username && result.data.user.role) {
        setUser({
          name: `${result.data.user.firstName} ${result.data.user.lastName}`,
          username: result.data.user.username,
          firstName: result.data.user.firstName,
          lastName: result.data.user.lastName,
          role: result.data.user.role
        });
        navigate('/home');
      } else {
        console.error("Incomplete user data:", result.data);
        alert('Incomplete user data received. Check console for details.');
      }
    } else {
      alert('Login failed: ' + result.data.error);
    }
  })
  .catch(err => {
    console.error(err);
    alert('An error occurred during login. Check console for details.');
  });

  };
  
  return (
    <div className="d-flex justify-content-center align-items-center bg-secondary vh-100">
      <div className="bg-white p-3 rounded w-25">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="identifier">
              <strong>Email or Username</strong>
            </label>
            <input
              type="text"
              placeholder="Enter Email or Username"
              autoComplete="off"
              name="identifier"
              className="form-control rounded-0"
              onChange={(e) => setIdentifier(e.target.value)}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="password">
              <strong>Password</strong>
            </label>
            <input
              type="password"
              placeholder="Enter password"
              name="password"
              className="form-control rounded-0"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-success w-100 rounded-0">
            Login
          </button>
        </form>
        <p>Don't have an account?</p>
        <Link to="/register" className="btn btn-default border w-100 bg-light rounded-0 text-decoration-none">
          Sign Up
        </Link>
      </div>
    </div>
  );
}

export default Login;
