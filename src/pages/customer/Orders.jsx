import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customerAuth as auth } from '../../services/firebase';
import { getCustomerOrders } from '../../services/orders';
import Header from '../../components/layout/Header';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { Package, ChevronRight, Clock, Loader2, Search, ArrowLeft, Filter, ExternalLink, MapPin } from 'lucide-react';

const CustomerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                loadOrders(user.uid);
            } else {
                loadOrders('anonymous_customer');
            }
        });
        return () => unsubscribe();
    }, []);

    const loadOrders = async (uid) => {
        setLoading(true);
        try {
            const data = await getCustomerOrders(uid);
            setOrders(data);
        } catch (error) {
            console.error("Error loading orders:", error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusConfig = (status) => {
        switch (status) {
            case 'Pending': return { color: 'text-amber-500 bg-amber-50 border-amber-100', label: 'Order Received' };
            case 'Processing': return { color: 'text-blue-500 bg-blue-50 border-blue-100', label: 'In Preparation' };
            case 'Shipped': return { color: 'text-indigo-500 bg-indigo-50 border-indigo-100', label: 'On the Way' };
            case 'Delivered': return { color: 'text-emerald-500 bg-emerald-50 border-emerald-100', label: 'Handed Over' };
            default: return { color: 'text-gray-500 bg-gray-50 border-gray-100', label: status };
        }
    };

    return (
        <>
            {/* Header Section */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
                <div>
                    <div className="flex items-center gap-3 text-[10px] font-black text-terracotta uppercase tracking-[0.2em] mb-4">
                        <Package size={14} />
                        Order History
                    </div>
                    <h1 className="text-4xl lg:text-5xl font-black text-deep-green leading-tight">
                        Your <span className="text-terracotta">Treasures</span>
                    </h1>
                </div>
                <div className="flex gap-4">
                    <div className="px-6 py-3 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3 group focus-within:ring-2 focus:ring-terracotta/20 transition-all">
                        <Search size={18} className="text-gray-300 group-focus-within:text-terracotta" />
                        <input type="text" placeholder="Search orders..." className="bg-transparent border-0 outline-none text-sm font-bold text-gray-700 placeholder:text-gray-300" />
                    </div>
                    <Button variant="outline" icon={Filter} className="bg-white border-0 shadow-sm rounded-2xl">Filter</Button>
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-32">
                    <div className="relative">
                        <Loader2 className="w-16 h-16 text-terracotta animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-2 h-2 bg-terracotta rounded-full animate-ping"></div>
                        </div>
                    </div>
                    <p className="text-gray-400 font-black uppercase tracking-[0.2em] text-xs mt-8">Syncing your collection...</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {orders.length > 0 ? orders.map((order) => {
                        const status = getStatusConfig(order.status);
                        return (
                            <Card key={order.id} className="p-0 border-0 shadow-xl shadow-gray-200/50 bg-white rounded-[2.5rem] overflow-hidden group hover:shadow-2xl transition-all duration-500">
                                {/* Order Meta Header */}
                                <div className="px-8 py-6 bg-soft-cream/30 border-b border-gray-100 flex flex-wrap gap-8 items-center">
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Order Reference</span>
                                        <p className="text-sm font-black text-deep-green">#{order.id.slice(-8).toUpperCase()}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date Placed</span>
                                        <p className="text-sm font-black text-deep-green">{order.date}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Investment</span>
                                        <p className="text-sm font-black text-deep-green">₹{order.total}</p>
                                    </div>
                                    <div className="space-y-1">
                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Shipping To</span>
                                        <div className="flex items-center gap-1.5 text-sm font-black text-deep-green group/addr relative cursor-help">
                                            <MapPin size={14} className="text-terracotta" />
                                            {order.customerName}
                                            <div className="absolute top-full left-0 mt-2 hidden group-hover/addr:block bg-deep-green text-white text-[10px] p-3 rounded-xl whitespace-nowrap z-20 shadow-xl">
                                                {order.shippingAddress}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="ml-auto">
                                        <Link to={`/customer/orders/${order.id}`}>
                                            <Button variant="ghost" className="text-terracotta font-black text-[10px] uppercase tracking-widest hover:bg-terracotta/5 px-4 rounded-xl h-10" icon={ExternalLink}>View Details</Button>
                                        </Link>
                                    </div>
                                </div>

                                {/* Order Items & Status */}
                                <div className="p-8">
                                    <div className="flex flex-col lg:flex-row gap-12 items-start lg:items-center">
                                        <div className="flex-grow space-y-6">
                                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${status.color}`}>
                                                <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></div>
                                                {status.label}
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {order.items.map((item, idx) => (
                                                    <div key={idx} className="flex gap-4 items-center bg-soft-cream/20 p-3 rounded-2xl border border-gray-50 hover:bg-white hover:border-gray-200 transition-all group/item">
                                                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white shadow-sm">
                                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover/item:scale-110 transition-transform" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-black text-deep-green leading-tight mb-1">{item.name}</p>
                                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Qty: {item.quantity} • ₹{item.price}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="w-full lg:w-auto shrink-0 flex flex-col gap-3">
                                            <Link to={`/customer/orders/${order.id}`} className="w-full">
                                                <Button size="lg" className="w-full px-10 h-14" icon={ChevronRight}>Track Progress</Button>
                                            </Link>
                                            <Button variant="outline" className="w-full h-14 bg-white border-gray-100 text-gray-400 hover:text-deep-green">Get Support</Button>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        );
                    }) : (
                        <div className="py-24 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-gray-200 text-center">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                                <Package size={40} />
                            </div>
                            <h2 className="text-2xl font-black text-deep-green mb-4">No treasures found</h2>
                            <p className="text-gray-500 font-medium mb-10 max-w-sm mx-auto">Your order history is a legacy waiting to be built. Start your journey with rural India today.</p>
                            <Link to="/products">
                                <Button size="lg" className="px-10" icon={ArrowLeft}>Browse Gallery</Button>
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </>
    );
};

export default CustomerOrders;
