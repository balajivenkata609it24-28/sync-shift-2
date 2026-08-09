import React, { useState, useEffect } from 'react';
import { sellerAuth as auth } from '../../services/firebase';
import { api } from '../../services/api';
import { Package, Truck, CheckCircle, Clock, ChevronDown, Loader2 } from 'lucide-react';

const SellerOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribeAuth = auth.onAuthStateChanged((user) => {
            if (user) {
                const fetchOrders = async () => {
                    try {
                        const data = await api.orders.getSellerOrders(user.uid);
                        setOrders(data);
                    } catch (error) {
                        console.error("Error fetching seller orders:", error);
                    } finally {
                        setLoading(false);
                    }
                };
                fetchOrders();
            } else {
                setLoading(false);
            }
        });
        return () => unsubscribeAuth();
    }, []);

    const handleStatusUpdate = async (orderId, newStatus) => {
        try {
            await api.orders.update(orderId, { status: newStatus });
            // Update local state dynamically
            setOrders(prev => prev.map(order => 
                order.id === orderId ? { ...order, status: newStatus } : order
            ));
        } catch (error) {
            console.error("Failed to update order", error);
            alert("Failed to update order status.");
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Processing': return 'bg-blue-100 text-blue-800';
            case 'Shipped': return 'bg-purple-100 text-purple-800';
            case 'Delivered': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-terracotta animate-spin mb-4" />
            <p className="text-gray-500 font-medium">Loading your orders...</p>
        </div>
    );

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Manage Orders</h1>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-700 uppercase">
                            <tr>
                                <th className="px-6 py-3">Order ID</th>
                                <th className="px-6 py-3">Customer</th>
                                <th className="px-6 py-3">Items</th>
                                <th className="px-6 py-3">Total</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => (
                                <tr key={order.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{order.id}</td>
                                    <td className="px-6 py-4">
                                        <div>
                                            <p className="font-medium text-gray-900">{order.customerName}</p>
                                            <p className="text-xs text-gray-500">{order.date}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            {order.items
                                                .filter(item => item.sellerId === auth.currentUser?.uid)
                                                .map((item, idx) => (
                                                    <div key={idx} className="flex items-center gap-2">
                                                        <span className="text-gray-500">{item.quantity}x</span>
                                                        <span>{item.name}</span>
                                                    </div>
                                                ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-semibold text-gray-900">
                                        ₹{order.items
                                            .filter(item => item.sellerId === auth.currentUser?.uid)
                                            .reduce((total, item) => total + (item.price * item.quantity), 0)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-2">
                                            <span className={`px-2 py-1 rounded-full text-xs text-center font-semibold ${getStatusColor(order.status)}`}>
                                                {order.status}
                                            </span>
                                            {/* Visual Progress Dot Stepper */}
                                            <div className="flex items-center justify-between px-1">
                                                <div className={`w-2 h-2 rounded-full ${['Pending', 'Processing', 'Shipped', 'Delivered'].indexOf(order.status) >= 0 ? 'bg-orange-500' : 'bg-gray-200'}`} title="Pending"></div>
                                                <div className={`h-0.5 flex-grow ${['Processing', 'Shipped', 'Delivered'].indexOf(order.status) >= 0 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
                                                <div className={`w-2 h-2 rounded-full ${['Processing', 'Shipped', 'Delivered'].indexOf(order.status) >= 0 ? 'bg-orange-500' : 'bg-gray-200'}`} title="Processing"></div>
                                                <div className={`h-0.5 flex-grow ${['Shipped', 'Delivered'].indexOf(order.status) >= 0 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
                                                <div className={`w-2 h-2 rounded-full ${['Shipped', 'Delivered'].indexOf(order.status) >= 0 ? 'bg-orange-500' : 'bg-gray-200'}`} title="Shipped"></div>
                                                <div className={`h-0.5 flex-grow ${['Delivered'].indexOf(order.status) >= 0 ? 'bg-orange-500' : 'bg-gray-200'}`}></div>
                                                <div className={`w-2 h-2 rounded-full ${['Delivered'].indexOf(order.status) >= 0 ? 'bg-orange-500' : 'bg-gray-200'}`} title="Delivered"></div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            {order.status === 'Pending' && (
                                                <button
                                                    onClick={() => handleStatusUpdate(order.id, 'Processing')}
                                                    className="px-3 py-1 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 text-xs font-medium border border-blue-200"
                                                >
                                                    Pack Order
                                                </button>
                                            )}
                                            {order.status === 'Processing' && (
                                                <button
                                                    onClick={() => handleStatusUpdate(order.id, 'Shipped')}
                                                    className="px-3 py-1 bg-purple-50 text-purple-600 rounded hover:bg-purple-100 text-xs font-medium border border-purple-200"
                                                >
                                                    Ship Order
                                                </button>
                                            )}
                                            {order.status === 'Shipped' && (
                                                <button
                                                    onClick={() => handleStatusUpdate(order.id, 'Delivered')}
                                                    className="px-3 py-1 bg-green-50 text-green-600 rounded hover:bg-green-100 text-xs font-medium border border-green-200"
                                                >
                                                    Mark Delivered
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {orders.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        No orders found.
                    </div>
                )}
            </div>
        </div>
    );
};

export default SellerOrders;
