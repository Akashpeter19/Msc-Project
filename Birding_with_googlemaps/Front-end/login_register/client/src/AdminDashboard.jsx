import React, { useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('http://localhost:3004/api/watchers')
      .then(response => {
        setUsers(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching users:', error);
        setLoading(false);
      });
  }, []);

  const makeAdmin = (id) => {
    axios.put(`http://localhost:3004/api/watchers/${id}/role`, { role: 'admin' })
      .then(() => {
        alert('User promoted to admin');
        setUsers(users.map(user => user._id === id ? { ...user, role: 'admin' } : user));
      })
      .catch(error => console.error('Error updating user:', error));
  };
  const demoteUser = (id) => {
    axios.put(`http://localhost:3004/api/watchers/${id}/role`, { role: 'user' })
      .then(() => {
        alert('Admin demoted to user');
        setUsers(users.map(user => user._id === id ? { ...user, role: 'user' } : user));
      })
      .catch(error => console.error('Error updating user:', error));
  };
  
  const removeUser = (id) => {
    axios.delete(`http://localhost:3004/api/watchers/${id}`)
      .then(() => {
        alert('User removed');
        setUsers(users.filter(user => user._id !== id));
      })
      .catch(error => console.error('Error removing user:', error));
  };

  if (loading) return <p>Loading users...</p>;

  return (
    <div className="container mt-5">
      <h2>Admin Dashboard</h2>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id}>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>
                {user.role === 'admin' ? (
                    <button className="btn btn-secondary btn-sm" onClick={() => demoteUser(user._id)}>
                    Demote to User
                    </button>
                ) : (
                    <button className="btn btn-info btn-sm" onClick={() => makeAdmin(user._id)}>
                     Make Admin
                    </button>
                )}
                {' '}
                    <button className="btn btn-danger btn-sm" onClick={() => removeUser(user._id)}>
                     Remove User
                </button>
            </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminDashboard;
