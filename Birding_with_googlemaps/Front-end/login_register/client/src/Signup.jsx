import { useState } from "react";
import { Link } from "react-router-dom";
import axios from 'axios';
import { useNavigate } from "react-router-dom";

function Signup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    axios.post('http://localhost:3004/register', { firstName, lastName, username, email, password })
    .then(result => {
      if (result.status === 201) {
        navigate('/login');
      } else {
        alert('Registration failed: ' + result.data.error);
      }
    })
    .catch(err => {
      console.error(err);
      if (err.response && err.response.data.error) {
        alert('Registration failed: ' + err.response.data.error);
      } else {
        alert('An unexpected error occurred.');
      }
    });
  
  };

  return (
    <div className="d-flex justify-content-center align-items-center bg-secondary vh-100">
      <div className="bg-white p-3 rounded w-25">
        <h2>Register</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="firstName"><strong>First Name</strong></label>
            <input type="text" placeholder="Enter First Name" name="firstName" className="form-control" onChange={e => setFirstName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label htmlFor="lastName"><strong>Last Name</strong></label>
            <input type="text" placeholder="Enter Last Name" name="lastName" className="form-control" onChange={e => setLastName(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label htmlFor="username"><strong>Choose a Username</strong></label>
            <input type="text" placeholder="Choose a Username" name="username" className="form-control" onChange={e => setUsername(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label htmlFor="email"><strong>Email Address</strong></label>
            <input type="email" placeholder="Enter Email Address" name="email" className="form-control" onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label htmlFor="password"><strong>Choose a Password</strong></label>
            <input type="password" placeholder="Enter at least 8 characters" name="password" className="form-control" onChange={e => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-success w-100">Register</button>
        </form>
        <p>Already Have an Account?</p>
        <Link to="/login" className="btn btn-default border w-100 bg-light rounded-0 text-decoration-none">
          Login
        </Link>
      </div>
      {showPopup && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '5px', textAlign: 'center' }}>
            <h2>Registration Successful!</h2>
            <button onClick={() => navigate('/login')} style={{ padding: '10px 20px', fontSize: '1rem', border: 'none', borderRadius: '5px', backgroundColor: '#4CAF50', color: 'white', cursor: 'pointer' }}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Signup;
