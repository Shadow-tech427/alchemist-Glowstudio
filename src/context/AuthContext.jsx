import { createContext, useState, useEffect } from "react";
import { googleLogout } from "@react-oauth/google";
import { authService } from "../services/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = async () => {
            const adminToken = localStorage.getItem("adminToken");
            const customerToken = localStorage.getItem("customerToken");
            const savedCustomer = localStorage.getItem("customerUser");

            try {
                if (adminToken) {
                    const data = await authService.getCurrentAdmin();
                    setUser({ ...data.admin, role: "admin" });
                } else if (customerToken && savedCustomer) {
                    setUser(JSON.parse(savedCustomer));
                }
            } catch {
                localStorage.removeItem("adminToken");
                localStorage.removeItem("customerToken");
                localStorage.removeItem("customerUser");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        initializeAuth();
    }, []);

    // NEW: Customer Google Registration / Login
    const googleRegisterCustomer = async (credential) => {
        const res = await fetch("https://alchemistglowstudiobackend.onrender.com/api/auth/customer/google-register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential }),
        });
        const data = await res.json();
        if (!res.ok || !data.successs) throw new Error(data.message || "Customer registration failed");

        localStorage.setItem("customerToken", data.token);
        localStorage.setItem("customerUser", JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
    };

    // NEW: Owner Google Login
    const googleLoginOwner = async (credential) => {
        const res = await fetch("https://alcehmistglowstudiobackend.onrender.com/api/auth/owner/google-login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ credential }),
        });
        const data = await res.json();
        if (!res.ok || !data.successs) throw new Error(data.message || "Owner login failed");

        localStorage.setItem("adminToken", data.token);
        setUser({ ...data.user, role: "admin" });
        return data.user;
    };

    // Updated Logout (clears both Owner and Customer tokens + Google One Tap seession)
    const logout = () => {
        googleLogout();
        localStorage.removeItem("adminToken");
        localStorage.removeItem("customerToken");
        localStorage.removeItem("customerUser");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, googleRegisterCustomer, googleLoginOwner, logout }}>
            {children}
        </AuthContext.Provider>
    );
};