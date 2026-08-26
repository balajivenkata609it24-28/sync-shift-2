import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Package, ShoppingBag, User, LogOut, Bot, Bell, Calendar } from 'lucide-react';

import { sellerDb as db, sellerAuth as auth } from '../../services/firebase';

const SellerLayout = () => {
    const location = useLocation();
    const [userEmail, setUserEmail] = React.useState('');

    React.useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) setUserEmail(user.email);
        });
        return () => unsubscribe();
    }, []);

    const menuItems = [
        { path: '/seller/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { path: '/scheduler', icon: <Calendar size={20} />, label: 'AI Staff Scheduler' },
        { path: '/seller/products/add', icon: <PlusCircle size={20} />, label: 'Add Product' },
        { path: '/seller/products', icon: <Package size={20} />, label: 'My Products' },
        { path: '/seller/orders', icon: <ShoppingBag size={20} />, label: 'Orders' },
        { path: '/seller/assistant', icon: <Bot size={20} />, label: 'AI Assistant' },
        { path: '/seller/profile', icon: <User size={20} />, label: 'Profile' },
        { path: '/seller/notifications', icon: <Bell size={20} />, label: 'Notifications' },
    ];

    return (
        <div className="flex min-h-screen bg-soft-cream">
            {/* Sidebar */}
            <aside className="w-64 bg-white shadow-md flex-shrink-0 hidden md:flex flex-col">
                <div className="p-6 border-b">
                    <h1 className="text-2xl font-black text-terracotta">SyncShift Portal</h1>
                </div>
                <nav className="flex-grow p-4 space-y-2">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === item.path
                                ? 'bg-orange-50 text-terracotta font-medium'
                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                }`}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </Link>
                    ))}
                </nav>
                <div className="p-4 border-t space-y-4">
                    <div className="px-4 py-2">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Logged in as</p>
                        <p className="text-xs font-bold text-deep-green truncate">{userEmail}</p>
                    </div>
                    <Link to="/" className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors font-bold text-sm">
                        <LogOut size={20} />
                        <span>Logout</span>
                    </Link>
                </div>
            </aside>

            {/* Mobile Header (visible only on small screens) */}
            {/* For MVP, relying on desktop sidebar mainly, but adding a wrapper for main content */}

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
                <Outlet />
            </main>
        </div>
    );
};

export default SellerLayout;
