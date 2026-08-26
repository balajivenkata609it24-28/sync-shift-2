import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    DollarSign, ShoppingBag, Package, PlusCircle,
    TrendingUp, BarChart3, Eye, Edit2, Trash2,
    Package as PackageIcon, Truck, CheckCircle, Clock,
    ArrowRight, TrendingDown, Users, MapPin, LayoutDashboard,
    ArrowUpRight, AlertCircle, User
} from 'lucide-react';
import { sellerAuth as auth } from '../../services/firebase';
import { api } from '../../services/api';
import ProductUpload from './ProductUpload';
import SellerProfile from './Profile';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const trackingSteps = [
    { status: 'Pending', label: 'Received', icon: <Clock size={24} /> },
    { status: 'Processing', label: 'Preparing', icon: <PackageIcon size={24} /> },
    { status: 'Shipped', label: 'On Way', icon: <Truck size={24} /> },
    { status: 'Delivered', label: 'Delivered', icon: <CheckCircle size={24} /> },
];

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('analysis');
    const [myProducts, setMyProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isDemoMode, setIsDemoMode] = useState(false);

    useEffect(() => {
        const unsubscribeAuth = auth.onAuthStateChanged((u) => {
            setUser(u);
            if (u) {
                // Mock data for fallback
                const mockOrders = [
                    { id: '1', customerName: 'Demo Customer', total: 1500, status: 'Delivered', date: '21 Feb 2026', items: [{ name: 'Handmade Pot', price: 750, quantity: 2, sellerId: u.uid, image: 'https://via.placeholder.com/150' }] },
                ];
                const mockProducts = [
                    { id: 'p1', name: 'Artisan Vase', price: 1200, category: 'Pottery', stock: 15, status: 'active', image: 'https://via.placeholder.com/150' }
                ];

                const loadData = async () => {
                    setLoading(true);
                    try {
                        const [productsData, ordersData] = await Promise.all([
                            api.products.getAll(u.uid),
                            api.orders.getSellerOrders(u.uid)
                        ]);
                        setMyProducts(productsData);
                        setOrders(ordersData);
                        setIsDemoMode(false);
                    } catch (error) {
                        console.error("Dashboard Load Error:", error);
                        setOrders(mockOrders);
                        setMyProducts(mockProducts);
                        setIsDemoMode(true);
                    } finally {
                        setLoading(false);
                    }
                };

                loadData();
            } else {
                setLoading(false);
            }
        });
        return () => unsubscribeAuth();
    }, []);

    const handleDeleteProduct = async (productId) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            try {
                await api.products.delete(productId);
                setMyProducts(prev => prev.filter(p => p.id !== productId));
            } catch (error) {
                console.error("Error deleting product:", error);
                alert("Failed to delete product.");
            }
        }
    };

    const handleViewOrder = (order) => {
        setSelectedOrder(order);
    };

    // Derived Statistics
    const stats = useMemo(() => {
        const totalSales = orders.reduce((sum, order) => {
            const sellerItems = order.items.filter(item => item.sellerId === user?.uid);
            const sellerTotal = sellerItems.reduce((s, item) => s + (item.price * item.quantity), 0);
            return sum + sellerTotal;
        }, 0);
        const totalOrders = orders.length;
        const activeProducts = myProducts.length;
        const pendingOrders = orders.filter(o => o.status === 'Pending').length;

        return [
            { id: 1, label: 'Total Revenue', value: `₹${totalSales.toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50', trend: '+12%' },
            { id: 2, label: 'Total Orders', value: totalOrders.toString(), icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+5%' },
            { id: 3, label: 'Active Products', value: activeProducts.toString(), icon: Package, color: 'text-orange-600', bg: 'bg-orange-50', trend: 'Live' },
            { id: 4, label: 'Pending tasks', value: pendingOrders.toString(), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', trend: 'Action Required' },
        ];
    }, [orders, myProducts, user?.uid]);

    // Calculate Weekly Sales Growth
    const chartData = useMemo(() => {
        const weeks = [0, 0, 0, 0]; // Last 4 weeks
        const now = new Date();

        orders.forEach(order => {
            const orderDate = new Date(order.date || Date.now());
            const diffDays = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24));
            const weekIndex = Math.floor(diffDays / 7);

            if (weekIndex >= 0 && weekIndex < 4) {
                const sellerItems = order.items.filter(item => item.sellerId === user?.uid);
                const sellerTotal = sellerItems.reduce((s, item) => s + (item.price * item.quantity), 0);
                weeks[3 - weekIndex] += sellerTotal; // 3-index to show current week on far right
            }
        });

        const maxVal = Math.max(...weeks, 1000); // at least 1000 for scale
        return weeks.map(val => ({
            value: val,
            height: (val / maxVal) * 100
        }));
    }, [orders, user?.uid]);

    const tabs = [
        { id: 'analysis', label: 'Business Stats', icon: TrendingUp },
        { id: 'sell', label: 'Sale product', icon: PlusCircle },
        { id: 'products', label: 'Inventory', icon: Package },
        { id: 'tracking', label: 'Order Track', icon: Truck },
        { id: 'profile', label: 'My Profile', icon: User },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-100';
            case 'Shipped': return 'bg-blue-50 text-blue-700 border-blue-100';
            case 'Delivered': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
            default: return 'bg-gray-50 text-gray-700 border-gray-100';
        }
    };

    return (
        <div className="max-w-7xl mx-auto pb-20">
            {/* Demo Mode Alert */}
            {isDemoMode && (
                <div className="mb-6 bg-amber-50 border-2 border-amber-200 p-4 rounded-3xl flex items-center gap-4 animate-pulse">
                    <div className="bg-amber-100 p-2 rounded-full text-amber-600">
                        <AlertCircle size={24} />
                    </div>
                    <div>
                        <h4 className="font-black text-amber-900 leading-tight">Syncing with Cloud (Limited Connectivity)</h4>
                        <p className="text-xs font-bold text-amber-700">Displaying cached or sample data. If you just uploaded products, they might take a moment to appear as indices are built.</p>
                    </div>
                </div>
            )}

            {/* Header / Welcome Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-4xl font-bold text-deep-green tracking-tight">
                        Welcome to SyncShift Dashboard ⚡
                    </h1>
                    <p className="text-gray-500 font-medium mt-1">Manage workforce schedules, staff shifts, and business operations seamlessly.</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/scheduler">
                        <Button variant="primary" icon={Clock} className="bg-gradient-to-r from-orange-600 to-terracotta shadow-lg shadow-orange-500/20">
                            Launch AI Scheduler
                        </Button>
                    </Link>
                    <Button variant="outline" icon={BarChart3}>Export Report</Button>
                </div>
            </div>

            {/* AI Staff Scheduler Feature Highlight Banner */}
            <div className="mb-10 bg-gradient-to-r from-deep-green to-emerald-900 text-white p-6 md:p-8 rounded-3xl shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-terracotta/20 blur-3xl rounded-full pointer-events-none"></div>
                <div className="space-y-2 relative z-10 max-w-xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-orange-200 text-xs font-bold border border-white/10">
                        <Clock size={14} className="animate-spin" />
                        Staff Scheduling Engine Active
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black text-white">AI Automated Staff Scheduler</h2>
                    <p className="text-gray-200 text-sm font-medium">
                        Automatically assign shifts, resolve roster conflicts, and balance employee working hours using smart AI algorithms.
                    </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 relative z-10">
                    <Link to="/scheduler">
                        <Button size="lg" className="bg-terracotta hover:bg-orange-700 text-white border-0 font-bold px-8 shadow-lg shadow-terracotta/30">
                            Manage Weekly Roster →
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Premium Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {stats.map((stat) => (
                    <Card key={stat.id} className="group relative hover:shadow-xl transition-all duration-300 overflow-hidden">
                        <div className={`absolute top-0 right-0 w-24 h-24 ${stat.bg} rounded-bl-full opacity-50 group-hover:scale-110 transition-transform`}></div>
                        <div className="relative z-10">
                            <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
                                <stat.icon size={24} />
                            </div>
                            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{stat.label}</p>
                            <div className="flex items-end justify-between mt-1">
                                <h3 className="text-3xl font-bold text-gray-900">{stat.value}</h3>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.id === 4 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'} flex items-center gap-1`}>
                                    {stat.id < 3 && <ArrowUpRight size={12} />}
                                    {stat.trend}
                                </span>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Navigation Tabs - Modern Design */}
            <div className="flex items-center gap-2 mb-8 bg-white/50 p-1.5 rounded-2xl border border-gray-100 w-fit backdrop-blur-sm shadow-sm overflow-x-auto no-scrollbar max-w-full">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id
                            ? 'bg-terracotta text-white shadow-lg shadow-terracotta/20 scale-105'
                            : 'text-gray-500 hover:text-gray-900 hover:bg-white'
                            }`}
                    >
                        <tab.icon size={18} />
                        <span className="whitespace-nowrap">{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* Dynamic Content Area */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {activeTab === 'analysis' && (
                    <div className="space-y-8">
                        {/* Summary Cards */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <Card className="lg:col-span-2">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xl font-bold text-deep-green flex items-center gap-2">
                                        <TrendingUp size={20} className="text-terracotta" />
                                        Sales Growth Insights
                                    </h3>
                                    <select className="bg-gray-50 border-0 rounded-lg text-sm font-semibold p-2">
                                        <option>Last 30 Days</option>
                                        <option>Last 6 Months</option>
                                    </select>
                                </div>
                                <div className="h-64 border-b border-l border-gray-100 relative flex items-end justify-around px-4 pb-2">
                                    {/* Dynamic Chart Representation */}
                                    {chartData.map((data, i) => (
                                        <div key={i} className="group relative w-16 flex flex-col items-center h-full justify-end">
                                            {/* Tooltip */}
                                            <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-deep-green text-white text-[10px] px-2 py-1 rounded shadow-lg z-20 whitespace-nowrap">
                                                ₹{data.value.toLocaleString()}
                                            </div>

                                            <div
                                                className="w-full bg-terracotta/20 rounded-t-lg transition-all group-hover:bg-terracotta/40"
                                                style={{ height: `${data.height}%` }}
                                            ></div>
                                            <div
                                                className="w-full bg-terracotta rounded-t-lg absolute bottom-0 transition-all group-hover:bg-terracotta-dark"
                                                style={{ height: `${data.height * 0.7}%` }}
                                            ></div>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-between mt-4 text-xs font-bold text-gray-400">
                                    <span>WK 1</span><span>WK 2</span><span>WK 3</span><span>WK 4</span>
                                </div>
                            </Card>

                            <Card className="bg-deep-green text-white border-0 shadow-xl shadow-deep-green/20">
                                <h3 className="text-xl font-bold mb-6">Market Opportunities</h3>
                                <div className="space-y-6">
                                    <div className="p-4 bg-white/10 rounded-2xl border border-white/5">
                                        <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-1">Trending Category</p>
                                        <h4 className="text-lg font-bold">Organic Forest Honey</h4>
                                        <p className="text-gray-400 text-sm mt-1">Demand is up 25% in metropolitan areas.</p>
                                    </div>
                                    <div className="p-4 bg-white/10 rounded-2xl border border-white/5">
                                        <p className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">Pricing Tip</p>
                                        <h4 className="text-lg font-bold">Optimal Range: ₹800-₹1200</h4>
                                        <p className="text-gray-400 text-sm mt-1">Artisan candles are selling fast at this price point.</p>
                                    </div>
                                    <Button variant="ghost" className="w-full text-white hover:bg-white/10 border border-white/20">
                                        View All Insights
                                    </Button>
                                </div>
                            </Card>
                        </div>

                        {/* Inventory Health */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <Card>
                                <h3 className="text-xl font-bold text-deep-green mb-6">Top Performers</h3>
                                <div className="space-y-4">
                                    {myProducts.slice(0, 3).map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-2xl transition-all group">
                                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100">
                                                <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-gray-900">{item.name}</h4>
                                                <p className="text-xs text-gray-500 font-medium">{item.category} • 12 Orders</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-terracotta">₹{item.price * 12}</p>
                                                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">TOP</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                            <Card>
                                <h3 className="text-xl font-bold text-deep-green mb-6">Inventory Health</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-5 bg-orange-50 rounded-2xl border border-orange-100">
                                        <AlertCircle className="text-orange-500 mb-2" size={20} />
                                        <p className="text-sm font-bold text-orange-900">Low Stock</p>
                                        <h4 className="text-2xl font-bold text-orange-600">3 Items</h4>
                                    </div>
                                    <div className="p-5 bg-red-50 rounded-2xl border border-red-100">
                                        <Trash2 className="text-red-500 mb-2" size={20} />
                                        <p className="text-sm font-bold text-red-900">Out of Stock</p>
                                        <h4 className="text-2xl font-bold text-red-600">0 Items</h4>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                )}

                {activeTab === 'sell' && (
                    <Card className="max-w-4xl mx-auto">
                        <ProductUpload user={user} onSuccess={async () => {
                            const sellerId = user?.uid || "anonymous_seller";
                            try {
                                const updatedProducts = await api.products.getAll(sellerId);
                                setMyProducts(updatedProducts);
                            } catch (err) {
                                console.error("Failed to refresh products after upload", err);
                            }
                            setActiveTab('products');
                        }} />
                    </Card>
                )}

                {activeTab === 'products' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                            <div>
                                <h2 className="text-2xl font-bold text-deep-green">Product Inventory</h2>
                                <p className="text-gray-500 text-sm font-medium">Manage and monitor your published catalogs.</p>
                            </div>
                            <Button variant="primary" icon={PlusCircle} onClick={() => setActiveTab('sell')}>New Product</Button>
                        </div>

                        <Card noPadding>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-100">
                                            <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Product Details</th>
                                            <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Pricing & Stock</th>
                                            <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Visibility</th>
                                            <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {myProducts.map((product) => (
                                            <tr key={product.id} className="group hover:bg-gray-50/50 transition-colors">
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-5">
                                                        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-sm flex-shrink-0 group-hover:scale-105 transition-transform duration-300">
                                                            <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-lg font-bold text-gray-900 leading-tight mb-1">{product.name}</h4>
                                                            <span className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-xl text-[11px] font-bold uppercase tracking-wider">
                                                                {product.category}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <p className="text-xl font-bold text-gray-900">₹{product.price}</p>
                                                    <div className="flex items-center gap-2 mt-1.5">
                                                        <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                            <div className={`h-full rounded-full ${product.stock > 10 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${Math.min(product.stock * 5, 100)}%` }}></div>
                                                        </div>
                                                        <span className="text-[11px] font-bold text-gray-500">{product.stock} Units</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase border ${product.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-gray-50 text-gray-600'}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${product.status === 'active' ? 'animate-pulse bg-emerald-500' : 'bg-gray-400'}`}></span>
                                                        {product.status || 'Active'}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex justify-end gap-2 translate-x-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                                                        <button className="p-2.5 text-blue-500 hover:bg-blue-50 rounded-xl" title="View"><Eye size={18} /></button>
                                                        <button className="p-2.5 text-amber-500 hover:bg-amber-50 rounded-xl" title="Edit"><Edit2 size={18} /></button>
                                                        <button onClick={() => handleDeleteProduct(product.id)} className="p-2.5 text-red-500 hover:bg-red-50 rounded-xl" title="Delete"><Trash2 size={18} /></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {myProducts.length === 0 && (
                                    <div className="p-20 text-center flex flex-col items-center">
                                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                                            <Package size={40} className="text-gray-300" />
                                        </div>
                                        <h4 className="text-xl font-bold text-gray-800">Your store is quiet...</h4>
                                        <p className="text-gray-500 mt-2 mb-8">Ready to share your craft with the world?</p>
                                        <Button size="lg" icon={PlusCircle} onClick={() => setActiveTab('sell')}>Launch First Product</Button>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                )}

                {activeTab === 'tracking' && (
                    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                            <div className="text-center md:text-left">
                                <h3 className="text-2xl font-bold text-deep-green">Active Shipments</h3>
                                <p className="text-gray-500 text-sm font-medium">Coordinate logistics and ensure your customers stay happy.</p>
                            </div>
                            <div className="flex divide-x divide-gray-100 w-full md:w-auto">
                                <div className="px-8 text-center">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">To Ship</p>
                                    <h4 className="text-2xl font-bold text-amber-600">{orders.filter(o => o.status === 'Pending').length}</h4>
                                </div>
                                <div className="px-8 text-center">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">In Transit</p>
                                    <h4 className="text-2xl font-bold text-blue-600">{orders.filter(o => o.status === 'Shipped').length}</h4>
                                </div>
                            </div>
                        </div>

                        {selectedOrder ? (
                            <div className="space-y-6">
                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    className="px-4 py-2 hover:bg-gray-100 rounded-xl text-gray-600 font-bold text-sm transition-all flex items-center gap-2 group"
                                >
                                    <ArrowRight className="rotate-180 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
                                </button>

                                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
                                    <Card className="xl:col-span-2">
                                        <div className="flex justify-between items-start mb-10">
                                            <div>
                                                <span className="text-xs font-bold text-terracotta uppercase tracking-[0.2em] mb-2 block">Premium Shipment</span>
                                                <h3 className="text-3xl font-bold text-deep-green tracking-tight">#{selectedOrder.id.slice(-8).toUpperCase()}</h3>
                                            </div>
                                            <div className={`px-5 py-2 rounded-2xl font-bold text-sm border-2 ${getStatusColor(selectedOrder.status)}`}>
                                                {selectedOrder.status}
                                            </div>
                                        </div>

                                        {/* Minimalist Progress Timeline */}
                                        <div className="relative py-12 px-4">
                                            <div className="absolute top-[50%] left-0 right-0 h-1 bg-gray-100 -translate-y-[50%]"></div>
                                            <div
                                                className="absolute top-[50%] left-0 h-1 bg-terracotta transition-all duration-1000 ease-out -translate-y-[50%]"
                                                style={{ width: `${((trackingSteps.findIndex(s => s.status === selectedOrder.status) + 1) / trackingSteps.length) * 100}%` }}
                                            ></div>

                                            <div className="relative flex justify-between">
                                                {trackingSteps.map((step, idx) => {
                                                    const isCompleted = idx <= trackingSteps.findIndex(s => s.status === selectedOrder.status);
                                                    const isCurrent = step.status === selectedOrder.status;

                                                    return (
                                                        <div key={idx} className="flex flex-col items-center">
                                                            <div className={`
                                                                w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-500
                                                                ${isCompleted ? 'bg-terracotta text-white scale-110' : 'bg-white text-gray-300'}
                                                                ${isCurrent ? 'ring-8 ring-terracotta/10 animate-bounce' : ''}
                                                            `}>
                                                                {step.icon}
                                                            </div>
                                                            <div className="text-center mt-4">
                                                                <p className={`text-[11px] font-black uppercase tracking-widest ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                                                                    {step.label}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="mt-12 pt-8 border-t border-gray-100">
                                            <h4 className="text-lg font-bold text-gray-900 mb-6">Package Contents</h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {selectedOrder.items.map((item, idx) => (
                                                    <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                                                        <img src={item.image} className="w-16 h-16 rounded-xl object-cover" />
                                                        <div>
                                                            <p className="font-bold text-gray-900 leading-tight">{item.name}</p>
                                                            <p className="text-sm font-semibold text-gray-500">{item.quantity} x ₹{item.price}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </Card>

                                    <Card>
                                        <h3 className="text-xl font-bold mb-8">Recipient Profile</h3>
                                        <div className="space-y-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-terracotta/10 rounded-full flex items-center justify-center text-terracotta font-bold text-xl">
                                                    {selectedOrder.customerName?.[0] || 'C'}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-gray-900">{selectedOrder.customerName}</h4>
                                                    <p className="text-sm text-gray-500">Premium Customer</p>
                                                </div>
                                            </div>

                                            <div className="p-5 bg-soft-cream/50 rounded-2xl border border-terracotta/10">
                                                <div className="flex items-center gap-3 mb-3 text-terracotta">
                                                    <MapPin size={20} />
                                                    <h5 className="font-bold text-sm uppercase tracking-widest">Ship to</h5>
                                                </div>
                                                <p className="text-gray-700 font-medium leading-relaxed">{selectedOrder.shippingAddress}</p>
                                            </div>

                                            <div className="space-y-3 pt-4">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400 font-semibold">Subtotal</span>
                                                    <span className="text-gray-900 font-bold">₹{selectedOrder.total - 150}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-400 font-semibold">Shipping (Rural Support Fee)</span>
                                                    <span className="text-emerald-600 font-bold">₹150</span>
                                                </div>
                                                <div className="flex justify-between text-xl border-t pt-4">
                                                    <span className="font-black text-gray-900">Total</span>
                                                    <span className="font-black text-terracotta">₹{selectedOrder.total}</span>
                                                </div>
                                            </div>

                                            <Button fullWidth size="lg" className="mt-4">Download Invoice</Button>
                                        </div>
                                    </Card>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {orders.map((order) => (
                                    <Card key={order.id} className="hover:scale-[1.02] transition-all cursor-pointer group" onClick={() => handleViewOrder(order)}>
                                        <div className="flex justify-between items-start mb-6">
                                            <div className={`p-2 rounded-xl border ${getStatusColor(order.status)}`}>
                                                {getStatusColor(order.status).includes('emerald') ? <CheckCircle size={20} /> : <Clock size={20} />}
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Order Date</p>
                                                <p className="text-xs font-bold text-gray-900 text-right">{order.date || 'Today'}</p>
                                            </div>
                                        </div>
                                        <h4 className="text-xl font-black text-deep-green mb-1 truncate">{order.customerName}</h4>
                                        <p className="text-sm font-semibold text-gray-500 mb-6">{order.items?.length || 0} Crafts • ₹{order.total}</p>

                                        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                                            <span className="text-xs font-black text-terracotta uppercase tracking-widest group-hover:pl-2 transition-all">Track Order</span>
                                            <ArrowRight size={18} className="text-terracotta opacity-0 group-hover:opacity-100 transition-all" />
                                        </div>
                                    </Card>
                                ))}
                                {orders.length === 0 && (
                                    <div className="lg:col-span-3 py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                                        <Truck size={48} className="mx-auto text-gray-200 mb-4" />
                                        <h4 className="text-xl font-bold text-gray-400">Waiting for your first order...</h4>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'profile' && (
                    <SellerProfile />
                )}
            </div>
        </div>
    );
};

export default Dashboard;
