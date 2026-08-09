import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { Package, Star, RefreshCw, ChevronRight } from 'lucide-react';
import Header from '../layout/Header';

const CustomerLayout = () => {
    const location = useLocation();

    const menuItems = [
        { path: '/customer/orders', icon: <Package size={20} />, label: 'My Orders' },
        { path: '/customer/reviews', icon: <Star size={20} />, label: 'My Reviews' },
        { path: '/customer/replacements', icon: <RefreshCw size={20} />, label: 'Replacements' },
    ];

    return (
        <div className="min-h-screen bg-soft-cream">
            <Header />
            <div className="pt-32 pb-20 max-w-screen-xl mx-auto px-6">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Sidebar Nav */}
                    <aside className="w-full md:w-64 space-y-2 shrink-0">
                        <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100">
                            {menuItems.map((item) => {
                                const isActive = location.pathname === item.path;
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex items-center justify-between px-6 py-4 rounded-2xl transition-all group ${isActive
                                            ? 'bg-terracotta text-white shadow-lg shadow-terracotta/20'
                                            : 'text-gray-500 hover:bg-soft-cream hover:text-deep-green'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            {item.icon}
                                            <span className="font-bold text-sm">{item.label}</span>
                                        </div>
                                        <ChevronRight size={16} className={`transition-transform ${isActive ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
                                    </Link>
                                );
                            })}
                        </div>
                    </aside>

                    {/* Content Area */}
                    <main className="flex-1">
                        <Outlet />
                    </main>
                </div>
            </div>
        </div>
    );
};

export default CustomerLayout;
