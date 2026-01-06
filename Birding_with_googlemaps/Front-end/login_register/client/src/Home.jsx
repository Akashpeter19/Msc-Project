import React from 'react';
import { Link } from 'react-router-dom';


function Home() {

  const styles = {
    main: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '4rem 2rem',
      backgroundColor: '#E0F7FA',
    },
    textSection: {
      maxWidth: '50%',
    },
    heading: {
      fontSize: '3rem',
      fontWeight: 'bold',
      marginBottom: '1rem',
      color: '#333',
    },
    paragraph: {
      fontSize: '1.2rem',
      marginBottom: '2rem',
      color: '#555',
    },
    button: {
      padding: '10px 20px',
      fontSize: '1.2rem',
      marginRight: '1rem',
      border: 'none',
      borderRadius: '5px',
      textDecoration: 'none',
    },
    learnMoreButton: {
      backgroundColor: '#007bff',
      color: '#fff',
    },
    getStartedButton: {
      backgroundColor: '#28a745',
      color: '#fff',
    },
    formToWatchersButton: {
      backgroundColor: '#ff5722',
      color: '#fff',
    },
    imageSection: {
      maxWidth: '50%',
    },
    birdImage: {
      width: '100%',
      borderRadius: '10px',
    },
  };

  return (
    <div>
      <main style={styles.main}>
        <div style={styles.textSection}>
          <h1 style={styles.heading}>Discover a new world of birding...</h1>
          <p style={styles.paragraph}>
            Explore the beauty of bird watching with the integration of Google Maps. Find the best spots, track your sightings, and join a community of enthusiasts.
          </p>
          <div>
            <Link to="/learn-more" style={{ ...styles.button, ...styles.learnMoreButton }}>Learn More</Link>
            <Link to="/register" style={{ ...styles.button, ...styles.getStartedButton }}>Get Started</Link>
          </div>
        </div>
        <div style={styles.imageSection}>
          <img src="/src/assets/images/bird_image.jpg" alt="Bird" style={styles.birdImage} />
        </div>
      </main>
    </div>
  );
}

export default Home;
