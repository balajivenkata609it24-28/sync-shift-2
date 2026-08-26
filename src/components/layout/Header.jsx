import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, Sparkles, LayoutDashboard, Menu, X, User, Clock, Bot } from 'lucide-react';
import Button from '../ui/Button';
import { customerAuth as auth } from '../../services/firebase';
import { signOut } from 'firebase/auth';
import { useToast } from '../../context/ToastContext';

const Header = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [user, setUser] = useState(null);
    const location = useLocation();
    const { addToast } = useToast();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);

        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
            setUser(currentUser);
        });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            unsubscribe();
        };
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            addToast('Successfully logged out.', 'success');
        } catch (error) {
            console.error('Logout error:', error);
            addToast('Error logging out.', 'error');
        }
    };

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'Dashboard', path: '/dashboard' },
        { name: 'AI Staff Scheduler', path: '/scheduler', highlight: true },
        { name: 'AI Assistant', path: '/seller/assistant' },
    ];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
                ? 'h-20 bg-white/90 backdrop-blur-lg shadow-sm border-b border-gray-100'
                : 'h-24 bg-transparent'
                }`}
        >
            <div className="max-w-screen-xl mx-auto px-6 h-full flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 bg-gradient-to-tr from-orange-600 to-terracotta text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg shadow-orange-500/20 transform group-hover:rotate-6 transition-transform">
                        <Clock className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-deep-green font-black text-2xl tracking-tight leading-none">SyncShift</span>
                        <span className="text-[10px] font-bold text-terracotta tracking-widest uppercase mt-0.5">AI Staff Scheduler</span>
                    </div>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden lg:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`text-sm font-bold transition-all relative py-2 flex items-center gap-1.5 ${location.pathname === link.path
                                    ? 'text-terracotta'
                                    : link.highlight
                                        ? 'text-deep-green hover:text-terracotta bg-orange-50 px-3 py-1.5 rounded-full border border-orange-200'
                                        : 'text-gray-600 hover:text-terracotta'
                                }`}
                        >
                            {link.highlight && <Sparkles size={14} className="text-terracotta animate-pulse" />}
                            {link.name}
                            <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-terracotta transform origin-left transition-transform duration-300 ${location.pathname === link.path ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                                }`}></span>
                        </Link>
                    ))}
                </nav>

                {/* Actions */}
                <div className="flex items-center gap-3">
                    <Link to="/scheduler" className="hidden sm:flex">
                        <Button size="md" variant="primary" icon={Sparkles} className="shadow-md shadow-terracotta/20">
                            Launch AI Scheduler
                        </Button>
                    </Link>

                    <div className="h-6 w-px bg-gray-200 mx-2 hidden lg:block"></div>

                    {user ? (
                        <div className="hidden lg:block font-semibold">
                            <Button size="md" variant="outline" onClick={handleLogout}>
                                Logout
                            </Button>
                        </div>
                    ) : (
                        <Link to="/customer/login" className="hidden lg:block font-semibold">
                            <Button size="md" variant="outline" icon={User}>
                                Sign In
                            </Button>
                        </Link>
                    )}

                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="lg:hidden p-2 text-gray-600 hover:bg-white rounded-xl transition-all"
                    >
                        {isOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <div
                className={`lg:hidden fixed inset-0 top-[80px] bg-white transform transition-transform duration-500 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                <div className="p-6 space-y-6">
                    <ul className="space-y-4">
                        {navLinks.map((link) => (
                            <li key={link.name}>
                                <Link
                                    to={link.path}
                                    className="block text-2xl font-bold text-gray-800"
                                    onClick={() => setIsOpen(false)}
                                >
                                    {link.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <div className="pt-6 border-t border-gray-100 space-y-4">
                        {user ? (
                            <Button fullWidth size="lg" variant="outline" onClick={() => { handleLogout(); setIsOpen(false); }}>
                                Logout
                            </Button>
                        ) : (
                            <Link to="/customer/login" onClick={() => setIsOpen(false)}>
                                <Button fullWidth size="lg">Login to Account</Button>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
