import React, { useState, useEffect } from 'react';
import { RefreshCw, Clock, AlertCircle, CheckCircle2, Package, Search } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { customerAuth as auth } from '../../services/firebase';
import { api } from '../../services/api';
import { getCustomerOrders } from '../../services/orders';
import { Link } from 'react-router-dom';

const Replacement = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submittedId, setSubmittedId] = useState(null);

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) loadEligibleOrders(user.uid);
            else setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const loadEligibleOrders = async (uid) => {
        try {
            const allOrders = await getCustomerOrders(uid);
            // Filter orders delivered within last 10 days
            const tenDaysAgo = new Date();
            tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);

            const eligible = allOrders.filter(order => {
                // If they requested a refund, always show it so they can see status
                if (order.refundRequested) return true;

                if (order.status !== 'Delivered') return false;
                const orderDate = new Date(order.date || Date.now());
                return orderDate >= tenDaysAgo;
            });
            setOrders(eligible);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleReplace = async (orderId) => {
        try {
            await api.orders.update(orderId, {
                refundRequested: true,
                refundStatus: 'Pending',
                refundRequestDate: new Date().toISOString()
            });
            setSubmittedId(orderId);
        } catch (error) {
            console.error("Refund request failed:", error);
            alert("Failed to submit refund request. Please try again.");
        }
    };

    if (submittedId) {
        return (
            <div className="py-24 bg-white rounded-[3rem] shadow-xl shadow-gray-200/50 text-center px-8 border border-green-100 animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-8">
                    <CheckCircle2 size={48} />
                </div>
                <h2 className="text-3xl font-black text-deep-green mb-4">Request Received!</h2>
                <p className="text-gray-600 font-bold mb-8 text-lg">We're sorry the product didn't meet your expectations.</p>
                <div className="bg-green-50 p-6 rounded-2xl border border-green-100 mb-10 max-w-md mx-auto">
                    <p className="text-green-800 font-black flex items-center justify-center gap-2">
                        <AlertCircle size={20} />
                        Your amount will be Refunded Within two days
                    </p>
                </div>
                <Button size="lg" onClick={() => setSubmittedId(null)} variant="outline" className="px-10 border-gray-200">Back to Dashboard</Button>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 text-[10px] font-black text-terracotta uppercase tracking-[0.2em]">
                    <RefreshCw size={14} />
                    Service
                </div>
                <h1 className="text-4xl font-black text-deep-green leading-tight">
                    Product <span className="text-terracotta">Replacement</span>
                </h1>
                <p className="text-sm font-bold text-gray-400">Eligible for 10 days after delivery</p>
            </div>

            {loading ? (
                <div className="py-20 text-center animate-pulse">
                    <RefreshCw className="w-12 h-12 text-terracotta/20 animate-spin mx-auto mb-4" />
                    <p className="text-gray-300 font-black uppercase text-xs tracking-widest">Checking eligibility...</p>
                </div>
            ) : orders.length > 0 ? (
                <div className="space-y-6">
                    {orders.map(order => (
                        <Card key={order.id} className="p-6 border-0 shadow-lg bg-white rounded-3xl overflow-hidden group">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 pb-4 border-b border-gray-50">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Order #{order.id.slice(-6).toUpperCase()}</p>
                                    <p className="text-sm font-black text-deep-green">{order.date}</p>
                                </div>
                                <div className="flex items-center gap-2 px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase tracking-widest">
                                    <Clock size={12} />
                                    Replacement Period Active
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="flex gap-4 items-center bg-soft-cream/10 p-2 rounded-2xl border border-gray-50">
                                        <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-black text-deep-green truncate">{item.name}</p>
                                            <p className="text-[10px] font-bold text-gray-400">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {order.refundStatus === 'Approved' ? (
                                <div className="bg-green-50 p-6 rounded-2xl border border-green-100 text-center">
                                    <div className="flex items-center justify-center gap-2 text-green-600 font-black uppercase tracking-widest text-xs mb-2">
                                        <CheckCircle2 size={16} />
                                        Refund Approved
                                    </div>
                                    <p className="text-green-800 font-bold text-sm">Transfer initiated. Done!</p>
                                </div>
                            ) : order.refundRequested ? (
                                <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 text-center">
                                    <div className="flex items-center justify-center gap-2 text-amber-600 font-black uppercase tracking-widest text-xs mb-2">
                                        <Clock size={16} />
                                        Request Pending
                                    </div>
                                    <p className="text-amber-800 font-bold text-sm">Reviewing your request...</p>
                                </div>
                            ) : (
                                <Button
                                    fullWidth
                                    variant="outline"
                                    className="border-terracotta/20 text-terracotta hover:bg-terracotta hover:text-white rounded-2xl h-12 text-xs uppercase font-black tracking-widest"
                                    onClick={() => handleReplace(order.id)}
                                >
                                    Request Replacement / Refund
                                </Button>
                            )}
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="py-24 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-gray-200 text-center">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                        <AlertCircle size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-deep-green mb-4">No eligible orders</h2>
                    <p className="text-gray-500 font-medium mb-10 max-w-sm mx-auto">Only products delivered within the last 10 days are eligible for replacement or the "Damaged Inside" refund policy.</p>
                    <Link to="/products">
                        <Button size="lg" className="px-10">Marketplace</Button>
                    </Link>
                </div>
            )}
        </div>
    );
};

export default Replacement;
