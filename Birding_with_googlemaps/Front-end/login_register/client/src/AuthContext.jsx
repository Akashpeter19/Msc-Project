import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios'; 
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        console.log("Retrieved user from storage:", storedUser);  
        return storedUser;
    });

    useEffect(() => {
        const fetchUser = async () => {
          try {
            const response = await axios.get('/api/session-check', { withCredentials: true });
            if (response.data.user) {
              setUser(response.data.user);
              console.log("User session retrieved and includes role:", response.data.user.role);
            }
          } catch (error) {
            console.error("Failed to fetch user session:", error);
            setUser(null);  
          }
        };
        fetchUser();
      }, []); 
      useEffect(() => {
        console.log("Storing user:", user);  
        localStorage.setItem('user', JSON.stringify(user));
      }, [user]); 
      

    const hasRole = (role) => {
        return user?.role === role;
    };

    return (
        <AuthContext.Provider value={{ user, setUser, hasRole }}>
            {children}
        </AuthContext.Provider>
    );
};
