import React, { createContext, useState, useEffect } from 'react';
import API from '../api/api.js';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', { email, password });
      
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      
      const userObj = {
        _id: data._id,
        name: data.name,
        email: data.email,
        username: data.username,
        avatar: data.avatar,
        techStack: data.techStack,
        githubUsername: data.githubUsername,
        timezone: data.timezone,
      };
      
      localStorage.setItem('user', JSON.stringify(userObj));
      setUser(userObj);
      toast.success('Logged in successfully!');
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, username) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/register', { name, email, password, username });
      
      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
      
      const userObj = {
        _id: data._id,
        name: data.name,
        email: data.email,
        username: data.username,
        avatar: data.avatar,
        techStack: data.techStack,
        githubUsername: data.githubUsername,
        timezone: data.timezone,
      };
      
      localStorage.setItem('user', JSON.stringify(userObj));
      setUser(userObj);
      toast.success('Registered successfully!');
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    try {
      const { data } = await API.put('/auth/profile', profileData);
      
      const userObj = {
        _id: data._id,
        name: data.name,
        email: data.email,
        username: data.username,
        avatar: data.avatar,
        techStack: data.techStack,
        githubUsername: data.githubUsername,
        timezone: data.timezone,
      };
      
      localStorage.setItem('user', JSON.stringify(userObj));
      setUser(userObj);
      toast.success('Profile updated successfully!');
      return true;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile';
      toast.error(message);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
