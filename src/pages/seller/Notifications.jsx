import React, { useState, useEffect } from 'react';
import { sellerAuth as auth } from '../../services/firebase';
import { api } from '../../services/api';
import { Bell, AlertCircle, CheckCircle2, Package, Clock, User, ArrowRight } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const SellerNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribeAuth = auth.onAuthStateChanged((user) => {
            if (user) {
                const fetchNotifications = async () => {
                    try {
                        const allOrders = await api.orders.getSellerOrders(user.uid);
                        const refundRequests = allOrders.filter(order => order.refundRequested === true)
                            .map(order => ({
                                ...order,
                                sellerItems: (order.items || []).filter(item => item.sellerId === user.uid)
                            }));
                        setNotifications(refundRequests);
                    } catch (error) {
                        console.error("Error fetching notifications:", error);
                    } finally {
                        setLoading(false);
                    }
                };
                fetchNotifications();
            } else {
                setLoading(false);
            }
        });

        return () => unsubscribeAuth();
    }, []);

    const handleProcessRefund = async (orderId) => {
        try {
            await api.orders.update(orderId, {
                refundStatus: 'Approved',
                processedDate: new Date().toISOString()
            });
            alert("Refund approved successfully!");
            
            // Refresh notifications list
            if (auth.currentUser) {
                const allOrders = await api.orders.getSellerOrders(auth.currentUser.uid);
                const refundRequests = allOrders.filter(order => order.refundRequested === true)
                    .map(order => ({
                        ...order,
                        sellerItems: (order.items || []).filter(item => item.sellerId === auth.currentUser.uid)
                    }));
                setNotifications(refundRequests);
            }
        } catch (error) {
            console.error("Error approving refund:", error);
            alert("Failed to approve refund. Please try again.");
        }
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 text-[10px] font-black text-terracotta uppercase tracking-[0.2em]">
                    <Bell size={14} />
                    Alerts Center
                </div>
                <h1 className="text-4xl font-black text-deep-green leading-tight">
                    Seller <span className="text-terracotta">Notifications</span>
                </h1>
                <p className="text-sm font-bold text-gray-400">Manage customer refund and replacement requests</p>
            </div>

            {loading ? (
                <div className="py-20 text-center animate-pulse">
                    <Bell className="w-12 h-12 text-terracotta/20 animate-spin mx-auto mb-4" />
                    <p className="text-gray-300 font-black uppercase text-xs tracking-widest">Checking for updates...</p>
                </div>
            ) : notifications.length > 0 ? (
                <div className="space-y-6">
                    {notifications.map(order => (
                        <Card key={order.id} className="p-0 border-0 shadow-lg bg-white rounded-[2rem] overflow-hidden group">
                            <div className="px-8 py-6 bg-red-50/50 border-b border-red-100 flex flex-wrap gap-6 items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center">
                                        <AlertCircle size={24} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest leading-none mb-1">New Refund Request</p>
                                        <h3 className="text-lg font-black text-deep-green">Order #{order.id.slice(-8).toUpperCase()}</h3>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Requested On</p>
                                        <p className="text-sm font-black text-deep-green">
                                            {order.refundRequestDate ? new Date(order.refundRequestDate).toLocaleDateString() : 'Recent'}
                                        </p>
                                    </div>
                                    <div className="h-8 w-px bg-gray-100"></div>
                                    <div className="bg-white px-4 py-2 rounded-xl border border-red-100 text-red-600 text-xs font-black uppercase tracking-widest">
                                        {order.refundStatus || 'Pending'}
                                    </div>
                                </div>
                            </div>

                            <div className="p-8">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <Package size={14} className="text-terracotta" /> Products Involved
                                        </div>
                                        <div className="space-y-4">
                                            {order.sellerItems.map((item, idx) => (
                                                <div key={idx} className="flex gap-4 items-center bg-soft-cream/10 p-4 rounded-2xl border border-gray-50">
                                                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-white">
                                                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-deep-green">{item.name}</p>
                                                        <p className="text-xs font-bold text-gray-400">Qty: {item.quantity} • ₹{item.price * item.quantity}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <User size={14} className="text-terracotta" /> Customer Info
                                        </div>
                                        <div className="bg-soft-cream/30 p-6 rounded-2xl border border-gray-50 space-y-3">
                                            <p className="text-md font-black text-deep-green leading-none">{order.customerName}</p>
                                            <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                                                <AlertCircle size={12} className="text-amber-500" />
                                                Reason: "Damaged / Not as described"
                                            </div>
                                        </div>
                                        <div className="flex gap-3">
                                            <Button fullWidth onClick={() => handleProcessRefund(order.id)} className="bg-deep-green hover:bg-black h-12 rounded-xl text-xs uppercase tracking-widest">
                                                Approve Refund
                                            </Button>
                                            <Button fullWidth variant="outline" className="h-12 rounded-xl text-xs uppercase tracking-widest border-gray-200">
                                                Contact Buyer
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="py-24 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-gray-200 text-center">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                        <CheckCircle2 size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-deep-green mb-4">You're all caught up!</h2>
                    <p className="text-gray-500 font-medium max-w-sm mx-auto">No pending refund requests or alerts at the moment. Keep up the great work!</p>
                </div>
            )}
        </div>
    );
};

export default SellerNotifications;
