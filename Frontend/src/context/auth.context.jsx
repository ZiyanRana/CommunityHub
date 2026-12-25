import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

// Reads the logged in user saved in the browser (if there is one)
const getSavedUser = () => {
    try {
        return JSON.parse(localStorage.getItem('user'));
    } catch (error) {
        console.error('Error reading saved user:', error);
        return null;
    }
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(getSavedUser());

    const saveLogin = (token, userData) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    const updateUser = (newData) => {
        const updatedUser = { ...user, ...newData };

        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
    };

    const clearLogin = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return <AuthContext.Provider value={{ user, saveLogin, updateUser, clearLogin }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
