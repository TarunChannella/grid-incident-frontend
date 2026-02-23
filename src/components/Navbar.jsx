import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Zap, ClipboardList, AlertTriangle, User } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

const Navbar = () => {
    const navigate = useNavigate();
    const role = localStorage.getItem('userRole');

    const handleLogout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('userRole');
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    if (!role) return null;

    return (
        <nav className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-md">
                    <Zap size={20} className="text-white" />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                    GridGuard
                </span>
            </div>

            <div className="flex items-center gap-6">
                {role === 'Admin' && (
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) => `flex items-center gap-2 font-semibold transition-colors ${isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-800'}`}
                    >
                        <ClipboardList size={18} /> Admin Dashboard
                    </NavLink>
                )}

                {role === 'Engineer' && (
                    <>
                        <NavLink
                            to="/report"
                            className={({ isActive }) => `flex items-center gap-2 font-semibold transition-colors ${isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-800'}`}
                        >
                            <AlertTriangle size={18} /> Report Incident
                        </NavLink>
                        <NavLink
                            to="/tasks"
                            className={({ isActive }) => `flex items-center gap-2 font-semibold transition-colors ${isActive ? 'text-primary' : 'text-gray-500 hover:text-gray-800'}`}
                        >
                            <ClipboardList size={18} /> My Tasks
                        </NavLink>
                    </>
                )}

                <div className="h-6 w-px bg-gray-200 mx-2"></div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                        <User size={14} className="text-gray-400" />
                        <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">{auth.currentUser?.displayName || 'User'}</span>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Logout"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
