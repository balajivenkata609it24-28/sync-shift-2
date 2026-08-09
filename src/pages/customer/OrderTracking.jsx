import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderById } from '../../services/orders';
import { Package, Truck, CheckCircle2, ArrowLeft, MapPin, Search, Clock, ShieldCheck, Mail, Phone } from 'lucide-react';
import Header from '../../components/layout/Header';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const OrderTracking = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrder();
    }, [id]);

    const loadOrder = async () => {
        setLoading(true);
        try {
            const data = await getOrderById(id);
            setOrder(data);
        } catch (error) {
            console.error("Error loading order:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-soft-cream flex flex-col">
                <Header />
                <div className="flex-grow flex flex-col items-center justify-center p-8">
                    <div className="relative">
                        <Clock className="w-16 h-16 text-terracotta animate-pulse" />
                    </div>
                    <p className="text-gray-400 font-black uppercase tracking-[0.2em] text-xs mt-8">Locating Order...</p>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-soft-cream flex flex-col">
                <Header />
                <div className="flex-grow flex flex-col items-center justify-center p-8">
                    <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl mb-8 border border-gray-100">
                        <Search size={32} className="text-gray-200" />
                    </div>
                    <h2 className="text-2xl font-black text-deep-green mb-4">Order Not Found</h2>
                    <Button onClick={() => window.history.back()}>Go Back</Button>
                </div>
            </div>
        );
    }

    const steps = [
        { status: 'Pending', icon: Package, label: 'Order Received' },
        { status: 'Processing', icon: Clock, label: 'In Preparation' },
        { status: 'Shipped', icon: Truck, label: 'On the Way' },
        { status: 'Delivered', icon: CheckCircle2, label: 'Delivered' }
    ];

    const currentStepIndex = steps.findIndex(step => step.status === order.status);

    return (
        <div className="min-h-screen bg-soft-cream flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-screen-xl mx-auto px-6">
                    {/* Navigation */}
                    <div className="mb-12">
                        <Link to="/customer/orders" className="group flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-terracotta transition-colors uppercase tracking-widest">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center group-hover:bg-terracotta group-hover:text-white transition-all shadow-sm">
                                <ArrowLeft size={16} />
                            </div>
                            My History
                        </Link>
                    </div>

                    {/* Order Highlights Card */}
                    <Card className="p-0 border-0 shadow-xl shadow-gray-200/50 bg-white rounded-[3rem] overflow-hidden mb-12">
                        <div className="px-10 py-8 bg-soft-cream/30 border-b border-gray-100 flex flex-wrap gap-10 items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-black text-deep-green mb-1">Order Tracking</h1>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <ShieldCheck size={12} className="text-terracotta" /> Reference: #{order.id.slice(-8).toUpperCase()}
                                </p>
                            </div>
                            <div className="flex gap-4">
                                <div className="text-right">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-0.5 block">Total Paid</span>
                                    <span className="text-2xl font-black text-deep-green">₹{order.total}</span>
                                </div>
                                <div className="ml-6 flex gap-2">
                                    <Button variant="outline" className="h-12 bg-white rounded-xl border-gray-100">Invoice</Button>
                                    <Button className="h-12 rounded-xl">Support</Button>
                                </div>
                            </div>
                        </div>

                        {/* Visual Progress Timeline */}
                        <div className="p-12 lg:p-20 bg-white">
                            <div className="relative">
                                {/* Background Line */}
                                <div className="absolute top-6 left-[10%] right-[10%] h-1 bg-gray-100 hidden md:block">
                                    <div
                                        className="h-full bg-terracotta transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(231,76,60,0.4)]"
                                        style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                                    ></div>
                                </div>

                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-12 md:gap-4">
                                    {steps.map((step, index) => {
                                        const isCompleted = index <= currentStepIndex;
                                        const isCurrent = index === currentStepIndex;
                                        const StepIcon = step.icon;
                                        const timelineUpdate = order.timeline?.find(t => t.status === step.status);

                                        return (
                                            <div key={index} className="flex md:flex-col items-center gap-6 md:gap-4 relative z-10 flex-1 group">
                                                <div className={`
                                                    w-14 h-14 rounded-[1.25rem] flex items-center justify-center transition-all duration-500
                                                    ${isCompleted ? 'bg-terracotta text-white shadow-xl shadow-terracotta/20 scale-110' : 'bg-gray-100 text-gray-300'}
                                                    ${isCurrent ? 'ring-4 ring-terracotta/10' : ''}
                                                `}>
                                                    <StepIcon size={24} />
                                                </div>
                                                <div className="text-left md:text-center">
                                                    <h4 className={`text-xs font-black uppercase tracking-widest ${isCompleted ? 'text-deep-green' : 'text-gray-300'}`}>
                                                        {step.label}
                                                    </h4>
                                                    {isCompleted && (
                                                        <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-tighter">
                                                            {timelineUpdate?.date || (index === 0 ? order.date : 'In Progress')}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                        {/* Items Section */}
                        <div className="lg:col-span-2 space-y-8">
                            <h2 className="text-2xl font-black text-deep-green flex items-center gap-4">
                                Items in <span className="text-terracotta">Transit</span>
                            </h2>
                            <Card className="p-8 border-0 shadow-lg shadow-gray-200/50 bg-white rounded-[2.5rem]">
                                <div className="space-y-8">
                                    {order.items.map((item, idx) => (
                                        <div key={idx} className="flex gap-8 group">
                                            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-soft-cream shrink-0">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            </div>
                                            <div className="flex-grow flex flex-col justify-between py-1">
                                                <div>
                                                    <h3 className="text-lg font-black text-deep-green group-hover:text-terracotta transition-colors">{item.name}</h3>
                                                    <p className="text-[10px] font-black text-terracotta uppercase tracking-[0.2em] mt-1">Handmade Treasure</p>
                                                </div>
                                                <div className="flex justify-between items-end">
                                                    <span className="text-sm font-bold text-gray-400">Quantity: {item.quantity}</span>
                                                    <span className="text-xl font-black text-deep-green">₹{item.price * item.quantity}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </Card>

                            <div className="p-10 rounded-[2.5rem] bg-indigo-50/50 border border-indigo-100 flex items-center gap-8">
                                <div className="w-16 h-16 rounded-[1.5rem] bg-indigo-500 text-white flex items-center justify-center shadow-lg">
                                    <Truck size={32} />
                                </div>
                                <div className="flex-grow">
                                    <h4 className="text-lg font-black text-deep-green leading-none mb-2">Safe Handover Guaranteed</h4>
                                    <p className="text-sm font-medium text-gray-500">Every order is hand-inspected for quality before it leaves the artisan hub to ensure you receive perfection.</p>
                                </div>
                            </div>
                        </div>

                        {/* Side Details */}
                        <div className="space-y-8">
                            <h2 className="text-2xl font-black text-deep-green">Delivery Focus</h2>
                            <Card className="p-8 border-0 shadow-lg shadow-gray-200/50 bg-white rounded-[2.5rem] space-y-10">
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                        <MapPin size={14} className="text-terracotta" /> Shipping Address
                                    </div>
                                    <div className="p-6 bg-soft-cream/30 rounded-2xl border border-gray-50">
                                        <p className="text-sm font-black text-deep-green leading-relaxed">{order.shippingAddress}</p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                        <Mail size={14} className="text-terracotta" /> Recipient Details
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-lg font-black text-deep-green leading-none">{order.customerName}</p>
                                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                                            <Phone size={12} />
                                            {order.phone || "Number Protected"}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-8 border-t border-gray-100 space-y-4">
                                    <div className="flex items-center gap-3 text-emerald-500">
                                        <CheckCircle2 size={16} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Authentic Rural Product</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-blue-500">
                                        <Truck size={16} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Carbon Neutral Delivery</span>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default OrderTracking;
