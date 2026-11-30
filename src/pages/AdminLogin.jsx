import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../hooks/useAuth";

const AdminLogin = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState('');
    const { login, googleLoginOwner } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(" ");
        setLoading(true);
        try {
            await login(email, password);
            navigate("/admin");
        } catch (err) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        setError(" ");
        setLoading(true);
        try {
            await googleLoginOwner(credentialResponse.credential);
            navigate("/admin"); // Redirects to your owner dashboard on success
        } catch (err) {
            setError(err.message || "Owner Google login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-crimson-900 py-20 px-4">
            <div className="bg-crimson-800 p-8 rounded-2xl border border-gold-500/20 w-full max-w-md">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-playfair gold-text font-bold">Admin Login</h2>
                    <p className="text-gray-400 mt-2">Sign in to manage your salon</p>
                </div>

                {error && (
                    <div className="bg-red-500/20 text-red-400 p-3 rounded-lg text-sm mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email Address Field */}
                    <div>
                        <label className="label-text flex items-center gap-2">
                            <FaEnvelope size={14} /> Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            autoComplete="username email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="input-field"
                            placeholder="admin@alchemistglowstudio.com"
                        />
                    </div>

                    {/* Password Field */}
                    <div>
                        <label className="label-text flex items-center gap-2">
                            <FaLock size={14} /> Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                id="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="input-field pr-12"
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gold-400/60 hover:text-gold-400"
                            >
                                {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary py-3"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="w-5 h-5 border-2 border-charcoal-900 border-t-transparent rounded-full animate-spin"></span>
                                Signing in...
                            </span>
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                <div className="my-6 flex items-center">
                    <div className="flex-grow border-t border-gold-500/20"></div>
                    <span className="mx-3 text-xs uppercase tracking-wider text-gray-400">Or continue with</span>
                    <div className="flex-grow border-t border-gold-500/20"></div>
                </div>

                <div className="flex justify-center">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => setError("Google Sign-In failed")}
                        text="signin_with"
                        context="signin"
                    />
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;