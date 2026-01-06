import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

function NewsFeed() {
  const { user, hasPermission, hasRole } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState({
    title: '',
    source: '',
    description: '',
    imageUrl: '',
    author: '',
    date: ''
  });

  useEffect(() => {
    fetch('http://localhost:3004/api/post')
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => setPosts(data))
      .catch(error => console.error('Error fetching posts:', error));
  }, []);

  const handleChange = (event) => {
    const { name, value, type } = event.target;
    if (type === 'file') {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPost({ ...newPost, imageUrl: reader.result });
      };
      reader.readAsDataURL(file);
    } else {
      setNewPost({ ...newPost, [name]: value });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!hasRole('admin')) {  
      alert('You do not have permission to post news.');
      return;
    }
    const postData = { ...newPost, date: new Date().toISOString(), username: user.username };

    fetch('http://localhost:3004/api/post', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(postData)
    })
      .then(response => response.json())
      .then(savedPost => {
        setPosts([...posts, savedPost]);
        setNewPost({ title: '', source: '', description: '', imageUrl: '', author: '', date: '' }); 
      })
      .catch(error => console.error('Error saving post:', error));
  };

  const handleFileClick = () => {
    document.getElementById('fileInput').click();
  };

  const styles = {
    feedContainer: {
      maxWidth: '800px',
      margin: '20px auto',
      backgroundColor: '#fff',
      padding: '20px',
      boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
    },
    inputContainer: {
      marginBottom: '20px',
      padding: '20px',
      backgroundColor: '#f9f9f9',
      borderRadius: '8px'
    },
    postContainer: {
      backgroundColor: '#f0f0f0',
      padding: '20px',
      borderRadius: '8px'
    },
    post: {
      marginBottom: '20px',
      borderBottom: '1px solid #ccc',
      paddingBottom: '15px'
    },
    image: {
      width: '50%',
      height: 'auto',
      borderRadius: '5px'
    },
    title: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#333'
    },
    description: {
      fontSize: '16px',
      color: '#666',
      marginBottom: '10px'
    },
    footer: {
      fontSize: '14px',
      color: '#999'
    },
    interactions: {
      marginTop: '10px'
    },
    button: {
      marginRight: '10px',
      padding: '6px 12px',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer'
    },
    likeButton: {
      backgroundColor: '#007bff',
      color: '#fff'
    },
    commentButton: {
      backgroundColor: '#28a745',
      color: '#fff'
    },
    inputField: {
      width: 'calc(100% - 24px)',
      padding: '12px',
      border: '1px solid #ccc',
      borderRadius: '4px'
    },
    buttonContainer: {
      textAlign: 'right',
      marginTop: '10px'
    }
  };

  return (
    <div style={styles.feedContainer}>
      {hasRole('admin') && (
        <form style={styles.inputContainer} onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Title"
            value={newPost.title}
            onChange={handleChange}
            style={styles.inputField}
          />
          <input
            type="text"
            name="source"
            placeholder="Source"
            value={newPost.source}
            onChange={handleChange}
            style={styles.inputField}
          />
          <textarea
            name="description"
            placeholder="What's on your mind?"
            value={newPost.description}
            onChange={handleChange}
            style={styles.inputField}
          />
          <input
            type="text"
            name="author"
            placeholder="Author"
            value={newPost.author}
            onChange={handleChange}
            style={styles.inputField}
          />
          <input
            type="file"
            id="fileInput"
            style={{ display: 'none' }}
            onChange={handleChange}
            accept="image/*"
          />
          <div style={styles.buttonContainer}>
            <button type="submit" style={{ ...styles.button, ...styles.likeButton }}>Post</button>
            <button type="button" onClick={handleFileClick} style={{ ...styles.button, ...styles.commentButton }}>Attach</button>
          </div>
        </form>
      )}
      <div style={styles.postContainer}>
        {posts.map(post => (
          <div key={post._id} style={styles.post}>
            {post.imageUrl && <img src={post.imageUrl} alt={post.title} style={styles.image} />}
            <h2 style={styles.title}>{post.title}</h2>
            <p style={styles.description}>{post.description}</p>
            <p style={styles.footer}>{`${post.author} - ${new Date(post.date).toLocaleDateString()}`}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default NewsFeed;
