import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { GoogleMap, useLoadScript, Marker } from '@react-google-maps/api';
import { AuthContext } from './AuthContext'; 
import { Link } from 'react-router-dom';



const libraries = ['places'];
const mapContainerStyle = {
  height: '400px',
  width: '100%',
};
const center = {
  lat: 52.626027,
  lng: -1.149025,
};

function Form() {
  const { user } = useContext(AuthContext);
  const [birdName, setBirdName] = useState('');
  const [species, setSpecies] = useState('');
  const [scientificTerm, setScientificTerm] = useState('');
  const [birdInfo, setBirdInfo] = useState('');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [postcode, setPostcode] = useState('');
  const [city, setCity] = useState(''); 
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [rarity, setRarity] = useState('common');
  const [image, setImage] = useState(null);
  const [timestamp, setTimestamp] = useState(() => new Date().toISOString());
  const navigate = useNavigate();
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyCRje-M-cyT9QCyqeYuZ2YcaAYo6d_xsxg',
    libraries,
  });

  const validateForm = () => {
    const newErrors = {};
    if (!birdName) newErrors.birdName = 'Bird name is required';
    if (!species) newErrors.species = 'Species is required';
    if (!scientificTerm) newErrors.scientificTerm = 'Scientific term is required';
    if (!birdInfo) newErrors.birdInfo = 'Bird information is required';
    if (!latitude && !longitude && !postcode) newErrors.location = 'Location or Postcode is required';
    if (!image) newErrors.image = 'Image is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    const currentTimestamp = new Date().toISOString();
    setTimestamp(currentTimestamp);
    setLoading(true);

    const formData = new FormData();
    formData.append('birdName', birdName);
    formData.append('species', species);
    formData.append('scientificTerm', scientificTerm);
    formData.append('birdInfo', birdInfo);
    formData.append('latitude', latitude);
    formData.append('longitude', longitude);
    formData.append('rarity', rarity);
    formData.append('image', image);
    formData.append('city', city);
    formData.append('postcode', postcode);
    formData.append('timestamp', currentTimestamp);
    formData.append('username', user.username);
    
    console.log('Form data:', Object.fromEntries(formData));

    try {
      const response = await axios.post('http://localhost:3004/api/bird-watch', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        withCredentials: true,  
      });
      console.log('Bird sighting submitted:', response.data);
      setLoading(false);  
      setShowPopup(true);  
  } catch (err) {
    console.error('Error submitting bird sighting:', err);
    setLoading(false);  
      alert('Failed to submit form, please try again.'); 
  }
  };

  const handlePopupClose = () => {
    setShowPopup(false);
    navigate('/home');
  };

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          reverseGeocode(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error('Error fetching location:', error);
        }
      );
    } else {
      console.error('Geolocation is not supported by this browser.');
    }
  };

  function YourComponent() {
    const style = {
      color: 'red',
      fontSize: '16px'
    };
  
    return <div style={style}>This text will be red and 16px in font size.</div>;
  }

  const geocodePostcode = async (postcode) => {
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${postcode}&key=AIzaSyCRje-M-cyT9QCyqeYuZ2YcaAYo6d_xsxg`
      );
      const location = response.data.results[0].geometry.location;
      setLatitude(location.lat);
      setLongitude(location.lng);
    } catch (error) {
      console.error('Error geocoding postcode:', error);
    }
  };
  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=AIzaSyCRje-M-cyT9QCyqeYuZ2YcaAYo6d_xsxg`
      );
      const results = response.data.results;
      if (results[0]) {
        const postalCodeComponent = results[0].address_components.find(comp => comp.types.includes('postal_code'));
        if (postalCodeComponent) {
          setPostcode(postalCodeComponent.long_name);
        } else {
          console.log("Postal code not found in the response.");
        }
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
  };
  
  const onMapClick = (event) => {
    const lat = event.latLng.lat();
    const lng = event.latLng.lng();
    setLatitude(lat);
    setLongitude(lng);
    reverseGeocode(lat, lng);
  };
 

  if (loadError) return 'Error loading maps';
  if (!isLoaded) return 'Loading Maps';

  return (
    <div>
      <div className="container mt-4">
        <div className="row justify-content-center">
          <div className="col-md-8 bg-white p-3 rounded">
            <h2>Form to Watchers</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="birdName"><strong>Bird Name</strong></label>
                <input
                  type="text"
                  placeholder="Enter Bird Name"
                  name="birdName"
                  className={`form-control ${errors.birdName ? 'is-invalid' : ''}`}
                  value={birdName}
                  onChange={(e) => setBirdName(e.target.value)}
                  required
                />
                {errors.birdName && <div className="invalid-feedback">{errors.birdName}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="species"><strong>Species</strong></label>
                <input
                  type="text"
                  placeholder="Enter Species"
                  name="species"
                  className={`form-control ${errors.species ? 'is-invalid' : ''}`}
                  value={species}
                  onChange={(e) => setSpecies(e.target.value)}
                  required
                />
                {errors.species && <div className="invalid-feedback">{errors.species}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="scientificTerm"><strong>Scientific Term</strong></label>
                <input
                  type="text"
                  placeholder="Enter Scientific Term"
                  name="scientificTerm"
                  className={`form-control ${errors.scientificTerm ? 'is-invalid' : ''}`}
                  value={scientificTerm}
                  onChange={(e) => setScientificTerm(e.target.value)}
                  required
                />
                {errors.scientificTerm && <div className="invalid-feedback">{errors.scientificTerm}</div>}
              </div>
              <div className="mb-3">
                <label><strong>Submission Timestamp</strong></label>
                <input
                  type="text"
                  name="timestamp"
                  value={timestamp}
                  className="form-control"
                  readOnly // Makes the input non-editable
                />
              </div>
              <div className="mb-3">
                <label htmlFor="birdInfo"><strong>Bird Information</strong></label>
                <textarea
                  placeholder="Enter Bird Information"
                  name="birdInfo"
                  className={`form-control ${errors.birdInfo ? 'is-invalid' : ''}`}
                  value={birdInfo}
                  onChange={(e) => setBirdInfo(e.target.value)}
                  required
                />
                {errors.birdInfo && <div className="invalid-feedback">{errors.birdInfo}</div>}
              </div>
              <div className="mb-3">
  <label htmlFor="location"><strong>Bird's Current Location</strong></label>
  <button type="button" onClick={handleGetCurrentLocation} className="btn btn-primary mb-2">
    Get Current Location
  </button>
  {latitude && longitude && (
    <div>
      <p>Latitude: {latitude.toFixed(4)}</p>
      <p>Longitude: {longitude.toFixed(4)}</p>
    </div>
  )}
  {errors.location && <div className="invalid-feedback">{errors.location}</div>}
</div>
<div className="mb-3">
  <GoogleMap
    id="map"
    mapContainerStyle={mapContainerStyle}
    zoom={8}
    center={{ lat: latitude || center.lat, lng: longitude || center.lng }}
    onClick={onMapClick}
  >
    {latitude && longitude && <Marker position={{ lat: latitude, lng: longitude }} />}
  </GoogleMap>
</div>
<div className="mb-3">
  <label><strong>Bird Rarity Level</strong></label>
  <div>
    <input
      type="radio"
      id="common"
      name="rarity"
      value="common"
      checked={rarity === 'common'}
      onChange={(e) => setRarity(e.target.value)}
    />
    <label htmlFor="common" className="ms-2">Common</label>
    <input
      type="radio"
      id="rare"
      name="rarity"
      value="rare"
      checked={rarity === 'rare'}
      onChange={(e) => setRarity(e.target.value)}
      className="ms-4"
    />
    <label htmlFor="rare" className="ms-2">Rare</label>
    <input
      type="radio"
      id="unknown"
      name="rarity"
      value="unknown"
      checked={rarity === 'unknown'}
      onChange={(e) => setRarity(e.target.value)}
      className="ms-4"
    />
    <label htmlFor="unknown" className="ms-2">Unknown</label>
  </div>
</div>
<div className="mb-3">
  <label htmlFor="image"><strong>Image of the Bird</strong></label>
  <input
    type="file"
    name="image"
    className={`form-control ${errors.image ? 'is-invalid' : ''}`}
    onChange={(e) => setImage(e.target.files[0])}
    required
  />
  {errors.image && <div className="invalid-feedback">{errors.image}</div>}
</div>
<div className="mb-3">
  <label htmlFor="city"><strong>City</strong></label>
  <input
    type="text"
    placeholder="Enter City"
    name="city"
    className={`form-control ${errors.city ? 'is-invalid' : ''}`}
    value={city}
    onChange={(e) => setCity(e.target.value)}
    required
  />
  {errors.city && <div className="invalid-feedback">{errors.city}</div>}
</div> 
<div className="mb-3">
  <label htmlFor="postcode"><strong>Postcode</strong></label>
  <input
    type="text"
    placeholder="Enter UK Postcode"
    name="postcode"
    className={`form-control ${errors.postcode ? 'is-invalid' : ''}`}
    pattern="^([A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2})$"
    value={postcode}
    onChange={(e) => {
      setPostcode(e.target.value);
      geocodePostcode(e.target.value);
    }}
    required
  />
  {errors.postcode && <div className="invalid-feedback">{errors.postcode}</div>}
</div>
<button type="submit" className="btn btn-success w-100" disabled={loading}>
  {loading ? 'Submitting...' : 'Submit'}
</button>
</form>
</div>
</div>
</div>

{showPopup && (
  <div style={{
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  }}>
    <div style={{
      backgroundColor: 'white',
      padding: '2rem',
      borderRadius: '5px',
      textAlign: 'center',
    }}>
      <h2>Form Submitted Successfully!</h2>
      <button onClick={handlePopupClose} style={{
        padding: '10px 20px',
        fontSize: '1rem',
        border: 'none',
        borderRadius: '5px',
        backgroundColor: '#4CAF50',
        color: 'white',
        cursor: 'pointer',
      }}>OK</button>
    </div>
  </div>
)}
</div>

);
}

export default Form;

                
                