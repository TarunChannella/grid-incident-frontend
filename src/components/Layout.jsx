import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Zap, Menu } from 'lucide-react';

const Layout = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <div className="flex flex-col md:flex-row h-screen bg-background overflow-hidden selection:bg-primary/20 selection:text-primary font-sans">
            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between bg-white border-b border-gray-100 px-6 py-4 z-40 shrink-0">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-tr from-primary to-accent-yellow rounded-xl flex items-center justify-center shadow-glow text-white">
                        <Zap size={18} fill="currentColor" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800 tracking-tight">GridGuard</h1>
                </div>
                <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-gray-500 hover:text-primary bg-gray-50 rounded-lg">
                    <Menu size={20} />
                </button>
            </div>
            {/* Ambient Background */}
            <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/20 rounded-full blur-[120px]" />
                <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] bg-accent-yellow/20 rounded-full blur-[100px]" />
            </div>

            <Sidebar
                isMobileMenuOpen={isMobileMenuOpen}
                setIsMobileMenuOpen={setIsMobileMenuOpen}
            />

            <main className="flex-1 overflow-y-auto relative z-10 custom-scrollbar scroll-smooth">
                <div className="max-w-[1600px] mx-auto p-6 md:p-10">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
