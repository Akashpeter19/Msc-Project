import React, { useContext, useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';
import { BsPersonCircle } from 'react-icons/bs';
import { FaShareAlt } from 'react-icons/fa';
import html2canvas from 'html2canvas';

function Profile() {
  const { user } = useContext(AuthContext);
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    profilePicture: '',
    phoneNumber: '',
    bio: '',
    experienceLevel: '',
    specialInterests: '',
    favoriteBirdSpecies: '',
    age: '',
    fieldNotes: ''
  });
  const [editMode, setEditMode] = useState(false);
  const [profilePicFile, setProfilePicFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      axios.get(`http://localhost:3004/api/watchers/${user.username}`)
        .then(response => {
          const {
            firstName = '', 
            lastName = '', 
            username = '', 
            email = '',
            profilePicture = '', 
            phoneNumber = '',
            bio = '',
            experienceLevel = '', 
            specialInterests = [],
            favoriteBirdSpecies = [],
            age = '', 
            fieldNotes = ''
          } = response.data;
          
          setProfileData({
            firstName,
            lastName,
            username,
            email,
            profilePicture,
            phoneNumber,
            bio,
            experienceLevel,
            specialInterests: specialInterests.join(', '),
            favoriteBirdSpecies: favoriteBirdSpecies.join(', '),
            age,
            fieldNotes
          });
        })
        .catch(error => {
          console.error('Error fetching profile data:', error);
        });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData({ ...profileData, [name]: value });
  };

  const handleProfilePicChange = (e) => {
    setProfilePicFile(e.target.files[0]);
  };

  const handleSave = () => {
    const formData = new FormData();
    if (profilePicFile) {
      formData.append('profilePicture', profilePicFile);
    }
  
    Object.keys(profileData).forEach(key => {
      let value = profileData[key];
  
      if (key === 'specialInterests' || key === 'favoriteBirdSpecies') {
        if (typeof value === 'string') {
          value = value.split(',').map(item => item.trim());
        } else {
          value = []; 
        }
      }
  
      formData.append(key, value);
    });
  
    axios.put(`http://localhost:3004/updateProfile`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
      .then(response => {
        setProfileData(response.data.user);
        setEditMode(false);
      })
      .catch(error => {
        console.error('Error saving profile data:', error);
      });
  };

  const handleEditToggle = () => {
    setEditMode(!editMode);
  };

  const handleShareProfile = () => {
    const profileElement = document.querySelector("#profile-container");
    profileElement.style.backgroundColor = "#fff"; // Set a background for better visibility
    profileElement.style.padding = "20px"; // Add padding for a neat image
    
    html2canvas(profileElement, { scale: 2 }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = imgData;
      link.download = `${profileData.username}_profile.png`;
      link.click();
    });
  };

  return (
    <div style={styles.container} id="profile-container">
      <div style={styles.header}>
        <div style={styles.profilePicContainer}>
          {profilePicFile || profileData.profilePicture ? (
            <img 
              src={profilePicFile ? URL.createObjectURL(profilePicFile) : `/uploads/${profileData.profilePicture}`} 
              alt="Profile" 
              style={styles.profilePic} 
            />
          ) : (
            <BsPersonCircle style={styles.defaultProfilePic} />
          )}
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleProfilePicChange} 
            style={styles.fileInput} 
            ref={fileInputRef} 
          />
          {editMode && (
            <button onClick={() => fileInputRef.current.click()} style={styles.updateButton}>
              Update Profile Picture
            </button>
          )}
        </div>
        <div style={styles.userInfo}>
          <h2 style={styles.userName}>{`${profileData.firstName} ${profileData.lastName}`}</h2>
          <p style={styles.userEmail}>{profileData.email}</p>
          <p style={styles.userInfoDetail}>{profileData.username}</p>
        </div>
        <button onClick={handleShareProfile} style={styles.shareButton}>
          <FaShareAlt />
        </button>
      </div>
      <div style={styles.form}>
        <div style={styles.formGroup}>
          <label>Phone Number</label>
          <input
            type="text"
            name="phoneNumber"
            value={profileData.phoneNumber || ''}
            onChange={handleChange}
            disabled={!editMode}
            style={styles.input}
          />
        </div>
        <div style={styles.formGroup}>
          <label>Bio</label>
          <textarea
            name="bio"
            value={profileData.bio || ''}
            onChange={handleChange}
            disabled={!editMode}
            style={styles.textarea}
          />
        </div>
        <div style={styles.formGroup}>
          <label>Experience Level</label>
          <select
            name="experienceLevel"
            value={profileData.experienceLevel || ''}
            onChange={handleChange}
            disabled={!editMode}
            style={styles.input}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Expert">Expert</option>
          </select>
        </div>
        <div style={styles.formGroup}>
          <label>Special Interests</label>
          <input
            type="text"
            name="specialInterests"
            value={profileData.specialInterests || ''}
            onChange={handleChange}
            disabled={!editMode}
            style={styles.input}
          />
        </div>
        <div style={styles.formGroup}>
          <label>Favorite Bird Species</label>
          <input
            type="text"
            name="favoriteBirdSpecies"
            value={profileData.favoriteBirdSpecies || ''}
            onChange={handleChange}
            disabled={!editMode}
            style={styles.input}
          />
        </div>
        <div style={styles.formGroup}>
          <label>Age</label>
          <input
            type="number"
            name="age"
            value={profileData.age || ''}
            onChange={handleChange}
            disabled={!editMode}
            style={styles.input}
          />
        </div>
        <div style={styles.formGroup}>
          <label>Field Notes</label>
          <textarea
            name="fieldNotes"
            value={profileData.fieldNotes || ''}
            onChange={handleChange}
            disabled={!editMode}
            style={styles.textarea}
          />
        </div>

        <button onClick={editMode ? handleSave : handleEditToggle} style={styles.editButton}>
          {editMode ? 'Save' : 'Edit'}
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '20px',
    backgroundColor: '#fff',
    borderRadius: '10px',
    boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '20px',
    justifyContent: 'space-between',
  },
  profilePicContainer: {
    position: 'relative',
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    overflow: 'hidden',
    marginRight: '20px',
    border: '0px solid #007bff',
  },
  profilePic: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  defaultProfilePic: {
    width: '100px',
    height: '100px',
    color: '#007bff',
    fontSize: '100px',
  },
  fileInput: {
    display: 'none',
  },
  updateButton: {
    position: 'absolute',
    bottom: '-20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    padding: '5px 10px',
    cursor: 'pointer',
    fontSize: '12px',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: 0,
  },
  userEmail: {
    fontSize: '16px',
    margin: 0,
  },
  userInfoDetail: {
    fontSize: '14px',
    color: '#555',
  },
  form: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  input: {
    padding: '10px',
    fontSize: '16px',
    borderRadius: '5px',
    border: '1px solid #ddd',
  },
  textarea: {
    padding: '10px',
    fontSize: '16px',
    borderRadius: '5px',
    border: '1px solid #ddd',
    resize: 'vertical',
  },
  editButton: {
    gridColumn: 'span 2',
    padding: '10px',
    fontSize: '16px',
    borderRadius: '5px',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    cursor: 'pointer',
    marginTop: '20px',
    justifySelf: 'end',
  },
  shareButton: {
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '50%',
    padding: '10px',
    cursor: 'pointer',
    fontSize: '16px',
    marginLeft: 'auto',
  },
};

export default Profile;
