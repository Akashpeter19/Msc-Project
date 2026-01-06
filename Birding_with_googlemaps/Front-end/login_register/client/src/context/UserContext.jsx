import React, { createContext, useContext, useState } from 'react';

// Create a context object
const UserContext = createContext(null);

// Create a provider component
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // Login function updates the state to hold user data
  const login = (userData) => {
    setUser(userData);  // This stores the entire userData object including name and username
  };

  // Logout function resets the state to null
  const logout = () => {
    setUser(null);
  };

  // The value passed to Provider should include all functions and state necessary for child components
  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};

// Custom hook to use the user context
export const useUser = () => useContext(UserContext);
