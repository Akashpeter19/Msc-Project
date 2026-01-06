import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { BsPersonFill } from 'react-icons/bs';
import { AuthContext } from './AuthContext';
import axios from 'axios';  

function Navbar() {
  const { user, setUser } = useContext(AuthContext); 
  const navigate = useNavigate();

  console.log("Logged in user role:", user?.role);

  const handleLogout = () => {
    axios.post('http://localhost:3004/logout')
      .then(() => {
        setUser(null);
        navigate('/login');
      })
      .catch(err => console.error("Logout failed:", err));
  };
  
  const styles = {
    navBar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 2rem',
      backgroundColor: '#fff',
      borderBottom: '1px solid #ddd',
    },
    logo: {
      fontSize: '1.5rem',
      fontWeight: 'bold',
      color: '#4CAF50',
      cursor: 'pointer', 
    },
    navLinks: {
      display: 'flex',
      gap: '1.5rem',
      alignItems: 'center',
    },
    link: {
      textDecoration: 'none',
      color: '#333',
      fontSize: '1rem',
      cursor: 'pointer',
    },
    dropdownMenu: {
      right: 0, 
      left: 'auto',
    },
    dropdownToggle: {
      border: 'none',
      backgroundColor: 'transparent',
      cursor: 'pointer',
      padding: 0,
    },
  };

  return (
    <nav style={styles.navBar}>
      <Link to="/home" style={{ textDecoration: 'none' }}> 
        <div style={styles.logo}>Birding with Google Maps</div>
      </Link>
      <div style={styles.navLinks}>
      {user?.role === 'superadmin' && <Link to="/admin-dashboard" style={styles.link}>Manage</Link>}
        <Link to="/form" style={styles.link}>Submit</Link>
        <Link to="/explore" style={styles.link}>Explore</Link>
        <Link to="/birdmap" style={styles.link}>BirdMap</Link>
        <Link to="/news-feed" style={styles.link}>News</Link>
        <Link to="/dashboard" style={styles.link}>Dashboard</Link>
        
        {user ? (
          <div className="dropdown">
            <button 
              className="btn dropdown-toggle" 
              type="button" 
              id="dropdownMenuButton" 
              data-bs-toggle="dropdown" 
              aria-expanded="false"
              style={styles.dropdownToggle}
            >
              <BsPersonFill style={{ fontSize: '1.5rem', color: '#333' }} />
            </button>
            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="dropdownMenuButton" style={styles.dropdownMenu}>
              <li>
                <Link className="dropdown-item" to="/profile">
                  {user.firstName} {user.lastName}
                </Link>
              </li>
              <li>
                <a className="dropdown-item" href="#" onClick={handleLogout}>
                  Sign Out
                </a>
              </li>
            </ul>
          </div>
        ) : (
          <Link to="/login" style={styles.link}>Sign In</Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
