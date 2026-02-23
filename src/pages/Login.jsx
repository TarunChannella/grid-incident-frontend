import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Mail, Lock, User, AlertCircle, Wrench, AlertTriangle } from 'lucide-react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { motion } from 'framer-motion';

const Login = () => {
    // ... (rest of the component up to the Name input field) ...
    // NOTE: I am doing a regex/multi-line match. Be careful with context.
    // Actually, it's safer to just provide the exact replacement block.

    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [mobileNumber, setMobileNumber] = useState('');
    const [role, setRole] = useState('Engineer');
    const [specialty, setSpecialty] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
                localStorage.setItem('userRole', role);
                navigate(role === 'Admin' ? '/dashboard' : '/report');
            } else {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                await updateProfile(userCredential.user, { displayName: name });

                // Sync to backend Supabase users table
                try {
                    await fetch('https://grid-incident-backend.onrender.com/api/users', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            uid: userCredential.user.uid,
                            name,
                            email,
                            role,
                            mobileNumber,
                            specialty: role === 'Engineer' ? specialty || 'General Tech' : null
                        })
                    });
                } catch (syncErr) {
                    console.error('Failed to sync user to database:', syncErr);
                    // Silently fail for Firebase auth success
                }

                localStorage.setItem('userRole', role);
                navigate(role === 'Admin' ? '/dashboard' : '/report');
            }
        } catch (err) {
            console.error(err);
            let msg = 'Authentication failed.';
            if (err.code === 'auth/invalid-credential') msg = 'Invalid credentials.';
            if (err.code === 'auth/email-already-in-use') msg = 'Email already in use.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex overflow-hidden bg-background">
            {/* Left Side - Colorful Brand Area */}
            <div className="hidden lg:flex w-5/12 bg-gradient-to-br from-primary to-secondary relative overflow-hidden items-center justify-center p-12 text-white">
                {/* Abstract Shapes */}
                <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-primary/70 rounded-full blur-[100px] opacity-80 mix-blend-multiply animate-pulse-slow" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-accent-yellow/70 rounded-full blur-[80px] opacity-70 mix-blend-multiply animate-pulse-slow" />

                <div className="relative z-10 text-white space-y-8">
                    <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center shadow-lg transform rotate-12">
                        <Zap size={40} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-6xl font-bold tracking-tight mb-4">Grid<br />Guard.</h1>
                        <p className="text-teal-50 text-xl font-medium max-w-sm leading-relaxed">
                            Smart incident response platform for the modern energy grid.
                        </p>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-white p-6 sm:p-10 rounded-3xl shadow-soft"
                >
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">
                            {isLogin ? 'Hello Again!' : 'Join the Team'}
                        </h2>
                        <p className="text-gray-500">
                            {isLogin ? 'Welcome back, please login to your dashboard.' : 'Create your account to start reporting.'}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-500 text-sm font-semibold flex items-center gap-2">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Role Segmented Control */}
                        <div className="p-1.5 bg-gray-50 rounded-xl flex">
                            {['Engineer', 'Admin'].map((r) => (
                                <button
                                    key={r}
                                    type="button"
                                    onClick={() => setRole(r)}
                                    className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${role === r
                                        ? 'bg-white text-gray-800 shadow-sm'
                                        : 'text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>

                        {!isLogin && (
                            <div className="space-y-4">
                                <div className="relative">
                                    <User className="absolute left-4 top-3.5 text-gray-400" size={20} />
                                    <input
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                                        placeholder="Full Name"
                                    />
                                </div>
                                <div className="relative">
                                    <User className="absolute left-4 top-3.5 text-gray-400" size={20} />
                                    <input
                                        type="tel"
                                        required
                                        value={mobileNumber}
                                        onChange={(e) => setMobileNumber(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                                        placeholder="Mobile Number"
                                    />
                                </div>
                                {role === 'Engineer' && (
                                    <div className="relative">
                                        <Wrench className="absolute left-4 top-3.5 text-gray-400" size={20} />
                                        <input
                                            type="text"
                                            required
                                            value={specialty}
                                            onChange={(e) => setSpecialty(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                                            placeholder="Specialty (e.g. High Voltage Repairs)"
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="relative">
                                <Mail className="absolute left-4 top-3.5 text-gray-400" size={20} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                                    placeholder="Email Address"
                                />
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-3.5 text-gray-400" size={20} />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-800 placeholder-gray-400 focus:bg-white focus:border-secondary focus:ring-2 focus:ring-secondary/20 outline-none transition-all"
                                    placeholder="Password"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-4 rounded-xl shadow-lg shadow-primary/30 transform hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                        >
                            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
                            {!loading && <ArrowRight size={20} />}
                        </button>
                    </form>

                    <p className="text-center text-gray-400 text-sm mt-8">
                        {isLogin ? "New user? " : "Has account? "}
                        <button
                            onClick={() => setIsLogin(!isLogin)}
                            className="text-primary font-bold hover:underline"
                        >
                            {isLogin ? 'Register' : 'Login'}
                        </button>
                    </p>

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={() => navigate('/public')}
                            className="w-full py-4 bg-orange-50 text-orange-600 font-bold rounded-xl hover:bg-orange-100 transition-colors flex items-center justify-center gap-2"
                        >
                            <AlertTriangle size={20} />
                            Report a Public Grid Issue
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
