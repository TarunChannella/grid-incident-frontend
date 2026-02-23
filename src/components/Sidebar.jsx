import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    AlertTriangle,
    LogOut,
    Menu,
    X,
    Zap,
    ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { cn } from '../lib/utils';

const Sidebar = ({ isMobileMenuOpen, setIsMobileMenuOpen }) => {
    const [isOpen, setIsOpen] = useState(true);
    const navigate = useNavigate();
    const userRole = localStorage.getItem('userRole');

    const handleLogout = async () => {
        await signOut(auth);
        localStorage.removeItem('userRole');
        navigate('/login');
    };

    const navItems = [
        {
            path: '/dashboard',
            name: 'Overview',
            icon: LayoutDashboard,
            role: 'Admin',
            activeColor: 'text-primary bg-primary/10'
        },
        {
            path: '/report',
            name: 'Report Incident',
            icon: AlertTriangle,
            role: 'Engineer',
            activeColor: 'text-secondary bg-secondary/10'
        },
        {
            path: '/tasks',
            name: 'My Tasks',
            icon: ClipboardList,
            role: 'Engineer',
            activeColor: 'text-accent-yellow bg-accent-yellow/10'
        }
    ];

    const filteredItems = navItems.filter(item => !item.role || item.role === userRole || userRole === 'Admin');

    return (
        <>
            {/* Mobile Backdrop */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="md:hidden fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-[55]"
                    />
                )}
            </AnimatePresence>

            <motion.div
                animate={{ width: isOpen ? 260 : 88 }}
                className={cn(
                    "bg-surface border-r border-gray-100 flex flex-col z-[60] transition-transform duration-300 shadow-soft h-full",
                    // Desktop styles
                    "hidden md:flex md:relative md:translate-x-0 h-screen",
                    // Mobile styles
                    "fixed inset-y-0 left-0 w-[260px] !max-w-[260px] flex",
                    isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                {/* Toggle Button (Desktop only) */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="hidden md:flex absolute -right-3 top-8 bg-white border border-gray-100 rounded-full p-2 text-gray-500 hover:text-primary shadow-sm"
                >
                    {isOpen ? <X size={14} /> : <Menu size={14} />}
                </button>

                {/* Logo */}
                <div className="p-8 flex items-center gap-4 overflow-hidden">
                    <div className="min-w-[48px] h-[48px] bg-gradient-to-tr from-primary to-accent-yellow rounded-2xl flex items-center justify-center shadow-glow text-white">
                        <Zap size={28} fill="currentColor" />
                    </div>
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                className="flex flex-col"
                            >
                                <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                                    GridGuard
                                </h1>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-3">
                    {filteredItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setIsMobileMenuOpen && setIsMobileMenuOpen(false)}
                            className={({ isActive }) => cn(
                                "flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-200 group relative overflow-hidden font-medium",
                                isActive
                                    ? item.activeColor
                                    : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                            )}
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon size={24} className={cn("relative z-10 transition-colors", isActive ? "" : "group-hover:scale-110 duration-200")} />
                                    <AnimatePresence>
                                        {isOpen && (
                                            <motion.span
                                                initial={{ opacity: 0, width: 0 }}
                                                animate={{ opacity: 1, width: 'auto' }}
                                                exit={{ opacity: 0, width: 0 }}
                                                className="relative z-10 whitespace-nowrap"
                                            >
                                                {item.name}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                    {isActive && (
                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-current rounded-r-full" />
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Logout */}
                <div className="p-6 border-t border-gray-50">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-4 py-4 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-2xl transition-colors group"
                    >
                        <LogOut size={24} className="group-hover:-translate-x-1 transition-transform" />
                        <AnimatePresence>
                            {isOpen && (
                                <motion.span
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: 'auto' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    className="font-medium whitespace-nowrap"
                                >
                                    Logout
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </button>
                </div>
            </motion.div>
        </>
    );
};

export default Sidebar;
