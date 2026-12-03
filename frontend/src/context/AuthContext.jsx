import { createContext, useContext, useEffect, useState } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check existing login when app loads
    const fetchUser = async () => {
        try {
            const res = await API.get("/auth/me");
            setUser(res.data.user);
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    // Login
    const login = async (userData) => {
        const res = await API.post(
            "/auth/login",
            userData
        );

        setUser(res.data.user);
        return res.data;
    };

    // Register
    const register = async (userData) => {
        const { data } = await API.post("/auth/register", userData);

        setUser(data.user);

        return data;
    };

    // Logout
    const logout = async () => {
        await API.post("/auth/logout");
        setUser(null);
    };

    useEffect(() => {
        fetchUser();
    }, []);

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout, fetchUser }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
