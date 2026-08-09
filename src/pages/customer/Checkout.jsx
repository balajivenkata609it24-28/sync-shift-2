import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/layout/Header';
import { useCart } from '../../context/CartContext';
import { customerAuth as auth } from '../../services/firebase';
import { api } from '../../services/api';
import { ShieldCheck, Truck, Lock, CreditCard, MapPin, Phone, User, CheckCircle2, QrCode, Copy, Check } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useToast } from '../../context/ToastContext';

const Checkout = () => {
    const { cart, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cod'); // 'cod' | 'upi'
    const [transactionId, setTransactionId] = useState('');
    const [copiedUpi, setCopiedUpi] = useState(false);
    const upiId = "9600325944@slc";

    const [formData, setFormData] = useState({
        name: '',
        address: '',
        city: '',
        pincode: '',
        phone: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCopyUpi = () => {
        navigator.clipboard.writeText(upiId);
        setCopiedUpi(true);
        addToast("UPI ID copied to clipboard!", "success");
        setTimeout(() => setCopiedUpi(false), 2500);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 0. Preliminary Stock Check
        const outOfStockItems = cart.items.filter(item => item.stock <= 0);
        if (outOfStockItems.length > 0) {
            addToast(`Some items are out of stock: ${outOfStockItems.map(i => i.name).join(', ')}`, 'error');
            return;
        }

        const exceededStockItems = cart.items.filter(item => item.quantity > item.stock);
        if (exceededStockItems.length > 0) {
            addToast(`Some items exceed available stock: ${exceededStockItems.map(i => `${i.name} (Only ${i.stock} left)`).join(', ')}`, 'error');
            return;
        }

        if (paymentMethod === 'upi' && !transactionId.trim()) {
            addToast("Please enter the 12-digit UPI UTR / Transaction ID after making payment.", 'error');
            return;
        }

        setIsSubmitting(true);

        try {
            const orderData = {
                customerId: auth.currentUser?.uid || "anonymous_customer",
                customerName: formData.name,
                shippingAddress: `${formData.address}, ${formData.city} - ${formData.pincode}`,
                phone: formData.phone,
                items: cart.items.map(item => ({
                    id: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.image,
                    sellerId: item.sellerId,
                    dbSource: item.dbSource || 'seller'
                })),
                total: cartTotal,
                paymentMethod: paymentMethod === 'upi' ? 'UPI / QR Code' : 'Cash on Delivery',
                paymentStatus: paymentMethod === 'upi' ? 'Paid (Pending Verification)' : 'Pending (COD)',
                transactionId: paymentMethod === 'upi' ? transactionId : null,
                status: 'Pending',
                date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
            };

            await api.orders.create(orderData);

            addToast('Order placed successfully!', 'success');
            clearCart();
            navigate('/customer/orders');
        } catch (error) {
            console.error("Error placing order:", error);
            addToast("Failed to place order: " + error.message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-soft-cream flex flex-col">
                <Header />
                <div className="flex-grow flex flex-col items-center justify-center p-8">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
                        <Lock className="text-gray-300" />
                    </div>
                    <p className="text-xl font-bold text-gray-500 mb-6">Your cart is empty</p>
                    <Button onClick={() => navigate('/products')}>Browse Products</Button>
                </div>
            </div>
        );
    }

    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=Alli-Pro%20Rural%20Marketplace&am=${cartTotal}&cu=INR`)}`;

    return (
        <div className="min-h-screen bg-soft-cream flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-screen-xl mx-auto px-6">
                    <div className="flex flex-col lg:flex-row gap-12">
                        {/* Main Checkout Section */}
                        <div className="lg:w-2/3 space-y-8">
                            <div>
                                <h1 className="text-4xl font-black text-deep-green mb-2">Checkout Flow</h1>
                                <p className="text-gray-500 font-medium">Complete your order to support our rural artisans</p>
                            </div>

                            <Card className="p-8 border-0 shadow-lg shadow-gray-200/50 bg-white rounded-[2.5rem]">
                                <div className="flex items-center gap-3 mb-8">
                                    <div className="w-10 h-10 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center font-black">1</div>
                                    <h2 className="text-2xl font-black text-deep-green">Shipping Details</h2>
                                </div>

                                <form onSubmit={handleSubmit} id="checkout-form" className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                            <User size={12} className="text-terracotta" /> Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            className="w-full bg-soft-cream border-0 rounded-2xl h-14 px-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all placeholder:text-gray-300"
                                            placeholder="Enter your full name"
                                            required
                                        />
                                    </div>
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                            <MapPin size={12} className="text-terracotta" /> Delivery Address
                                        </label>
                                        <textarea
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            className="w-full bg-soft-cream border-0 rounded-2xl p-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all min-h-[120px] placeholder:text-gray-300"
                                            placeholder="Enter complete house address"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">City</label>
                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            className="w-full bg-soft-cream border-0 rounded-2xl h-14 px-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all placeholder:text-gray-300"
                                            placeholder="City"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pincode</label>
                                        <input
                                            type="text"
                                            name="pincode"
                                            value={formData.pincode}
                                            onChange={handleChange}
                                            className="w-full bg-soft-cream border-0 rounded-2xl h-14 px-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all placeholder:text-gray-300"
                                            placeholder="6-digit PIN"
                                            required
                                        />
                                    </div>
                                    <div className="md:col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                            <Phone size={12} className="text-terracotta" /> Contact Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="w-full bg-soft-cream border-0 rounded-2xl h-14 px-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all placeholder:text-gray-300"
                                            placeholder="10-digit mobile number"
                                            required
                                        />
                                    </div>
                                </form>
                            </Card>

                            <Card className="p-8 border-0 shadow-lg shadow-gray-200/50 bg-white rounded-[2.5rem]">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-10 h-10 rounded-xl bg-olive-green/10 text-olive-green flex items-center justify-center font-black">2</div>
                                    <h2 className="text-2xl font-black text-deep-green">Payment Method</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                    {/* COD Option */}
                                    <div
                                        onClick={() => setPaymentMethod('cod')}
                                        className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${paymentMethod === 'cod' ? 'border-olive-green bg-emerald-50/30' : 'border-gray-100 hover:border-gray-200 bg-white'}`}
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-olive-green/10 flex items-center justify-center text-olive-green">
                                            <Truck size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-black text-deep-green text-sm uppercase">Cash on Delivery</h4>
                                            <p className="text-[11px] font-bold text-gray-400">Pay when order arrives</p>
                                        </div>
                                        <div className="ml-auto">
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${paymentMethod === 'cod' ? 'bg-olive-green text-white' : 'border-2 border-gray-300'}`}>
                                                {paymentMethod === 'cod' && <CheckCircle2 size={14} />}
                                            </div>
                                        </div>
                                    </div>

                                    {/* UPI QR Code Option */}
                                    <div
                                        onClick={() => setPaymentMethod('upi')}
                                        className={`p-6 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 ${paymentMethod === 'upi' ? 'border-terracotta bg-orange-50/30' : 'border-gray-100 hover:border-gray-200 bg-white'}`}
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-terracotta/10 flex items-center justify-center text-terracotta">
                                            <QrCode size={20} />
                                        </div>
                                        <div>
                                            <h4 className="font-black text-deep-green text-sm uppercase">UPI / QR Code</h4>
                                            <p className="text-[11px] font-bold text-gray-400">GPay, PhonePe, Paytm</p>
                                        </div>
                                        <div className="ml-auto">
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${paymentMethod === 'upi' ? 'bg-terracotta text-white' : 'border-2 border-gray-300'}`}>
                                                {paymentMethod === 'upi' && <CheckCircle2 size={14} />}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* QR Code Display Section when UPI selected */}
                                {paymentMethod === 'upi' && (
                                    <div className="p-6 bg-orange-50/50 border border-orange-100 rounded-3xl space-y-6 animate-in fade-in zoom-in-95 duration-300">
                                        <div className="flex flex-col md:flex-row items-center gap-8">
                                            <div className="bg-white p-4 rounded-2xl shadow-md border border-gray-100 flex flex-col items-center">
                                                <img src="/upi-qr.jpg?v=2" onError={(e) => { e.target.src = qrCodeUrl; }} alt="Official UPI QR Code" className="w-52 h-52 object-contain rounded-lg p-2 bg-white" />
                                                <span className="text-[11px] font-black text-terracotta uppercase tracking-widest mt-2">Scan & Pay ₹{cartTotal}</span>
                                            </div>

                                            <div className="space-y-4 flex-1 text-center md:text-left">
                                                <div>
                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Official UPI ID</span>
                                                    <div className="flex items-center gap-3 mt-1 justify-center md:justify-start">
                                                        <code className="bg-white px-4 py-2 rounded-xl text-lg font-black text-deep-green border border-gray-200 select-all">{upiId}</code>
                                                        <button
                                                            type="button"
                                                            onClick={handleCopyUpi}
                                                            className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition"
                                                            title="Copy UPI ID"
                                                        >
                                                            {copiedUpi ? <Check size={18} className="text-green-600" /> : <Copy size={18} />}
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="space-y-1">
                                                    <p className="text-xs font-bold text-gray-600">Supported Apps:</p>
                                                    <div className="flex items-center gap-2 justify-center md:justify-start text-xs font-black text-gray-500">
                                                        <span className="px-2.5 py-1 bg-white rounded-lg border text-blue-600">GPay</span>
                                                        <span className="px-2.5 py-1 bg-white rounded-lg border text-purple-600">PhonePe</span>
                                                        <span className="px-2.5 py-1 bg-white rounded-lg border text-sky-600">Paytm</span>
                                                        <span className="px-2.5 py-1 bg-white rounded-lg border text-orange-600">BHIM</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-orange-100 space-y-2">
                                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block">
                                                Transaction / UTR Reference ID (12 Digits) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={transactionId}
                                                onChange={(e) => setTransactionId(e.target.value)}
                                                placeholder="e.g. 423819283741"
                                                className="w-full bg-white border border-orange-200 rounded-xl h-12 px-4 text-gray-800 font-bold focus:ring-2 focus:ring-terracotta outline-none"
                                                required={paymentMethod === 'upi'}
                                            />
                                            <p className="text-[11px] text-gray-400">After completing payment in your UPI app, enter the 12-digit UTR/Reference ID from the payment receipt.</p>
                                        </div>
                                    </div>
                                )}
                            </Card>
                        </div>

                        {/* Order Summary Sidebar */}
                        <div className="lg:w-1/3">
                            <Card className="p-8 border-0 shadow-2xl shadow-gray-200/50 bg-white sticky top-24 rounded-[2.5rem]">
                                <h2 className="text-2xl font-black text-deep-green mb-8">Order Review</h2>

                                <div className="space-y-4 mb-8 max-h-[240px] overflow-y-auto no-scrollbar pr-2">
                                    {cart.items.map(item => (
                                        <div key={item.id} className="flex gap-4 group">
                                            <div className="w-12 h-12 rounded-xl border border-gray-100 overflow-hidden shrink-0">
                                                <img src={item.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                            </div>
                                            <div className="flex-grow">
                                                <h4 className="text-sm font-bold text-gray-700 leading-tight line-clamp-1">{item.name}</h4>
                                                <div className="flex justify-between items-center mt-1">
                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Qty: {item.quantity}</span>
                                                    <span className="text-sm font-black text-deep-green">₹{item.price * item.quantity}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-8 border-t border-gray-100 space-y-4 mb-8">
                                    <div className="flex justify-between">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Subtotal</span>
                                        <span className="text-lg font-black text-deep-green">₹{cartTotal}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Shipping</span>
                                        <span className="text-lg font-black text-olive-green uppercase">Free</span>
                                    </div>
                                    <div className="flex justify-between items-end pt-4 border-t border-dashed border-gray-100">
                                        <div>
                                            <span className="text-[10px] font-black text-terracotta uppercase tracking-widest block mb-1">Final Amount</span>
                                            <span className="text-4xl font-black text-deep-green">₹{cartTotal}</span>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    type="submit"
                                    form="checkout-form"
                                    size="lg"
                                    className="w-full h-16 text-lg font-black shadow-xl shadow-deep-green/10 bg-deep-green hover:bg-black"
                                    loading={isSubmitting}
                                    icon={ShieldCheck}
                                >
                                    Confirm Order
                                </Button>

                                <div className="mt-8 space-y-4">
                                    <div className="flex items-center gap-3 text-gray-400">
                                        <Lock size={14} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">256-bit Secure Trade</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-400">
                                        <Truck size={14} />
                                        <span className="text-[10px] font-black uppercase tracking-widest">Direct Artisan Dispatch</span>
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

export default Checkout;
