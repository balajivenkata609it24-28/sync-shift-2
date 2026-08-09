import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/layout/Header';
import { useCart } from '../../context/CartContext';
import { Trash2, ArrowLeft, ShoppingCart, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const Cart = () => {
    const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-soft-cream flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-screen-xl mx-auto px-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-12">
                        <div>
                            <h1 className="text-4xl font-black text-deep-green mb-2">Shopping <span className="text-terracotta">Bag</span></h1>
                            <p className="text-gray-500 font-medium">You have {cart.items.length} treasures in your bag</p>
                        </div>
                        <Link to="/products">
                            <Button variant="ghost" icon={ArrowLeft} className="text-gray-500 font-bold">Continue Shopping</Button>
                        </Link>
                    </div>

                    {cart.items.length === 0 ? (
                        <div className="py-24 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-gray-200 text-center">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                                <ShoppingCart size={40} />
                            </div>
                            <h2 className="text-2xl font-black text-deep-green mb-4">Your bag is empty</h2>
                            <p className="text-gray-500 font-medium mb-10 max-w-sm mx-auto">Explore unique handmade products from India's talented rural artisans.</p>
                            <Link to="/products">
                                <Button size="lg" className="px-10">Start Discovering</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col lg:flex-row gap-12">
                            {/* Items List */}
                            <div className="lg:w-2/3 space-y-6">
                                {cart.items.map(item => (
                                    <Card key={item.id} className="p-6 border-0 shadow-lg shadow-gray-200/50 hover:shadow-xl transition-all bg-white group">
                                        <div className="flex flex-col sm:flex-row gap-6">
                                            {/* Image */}
                                            <div className="relative w-full sm:w-32 aspect-square rounded-2xl overflow-hidden shrink-0">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            </div>

                                            {/* Content */}
                                            <div className="flex-grow flex flex-col justify-between">
                                                <div>
                                                    <div className="flex justify-between items-start mb-1">
                                                        <Link to={`/products/${item.id}`} className="text-xl font-black text-deep-green hover:text-terracotta transition-colors leading-tight line-clamp-1">
                                                            {item.name}
                                                        </Link>
                                                        <button
                                                            onClick={() => removeFromCart(item.id)}
                                                            className="text-gray-300 hover:text-red-500 transition-colors p-1"
                                                        >
                                                            <Trash2 size={20} />
                                                        </button>
                                                    </div>
                                                    <p className="text-xs font-black text-terracotta uppercase tracking-widest mb-4">Handmade Tradition</p>

                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xl font-black text-deep-green">₹{item.price}</span>
                                                        <span className="text-gray-400 text-xs font-bold line-through">₹{(item.price * 1.2).toFixed(0)}</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between mt-6">
                                                    {/* Quantity Controls */}
                                                    <div className="inline-flex items-center gap-1 p-1 bg-soft-cream rounded-xl border border-gray-100">
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-white hover:text-terracotta hover:shadow-sm transition-all disabled:opacity-30"
                                                            disabled={item.quantity <= 1}
                                                        >
                                                            <Minus size={14} />
                                                        </button>
                                                        <span className="w-10 text-center font-black text-deep-green text-sm">{item.quantity}</span>
                                                        <button
                                                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-white hover:text-terracotta hover:shadow-sm transition-all disabled:opacity-30"
                                                            disabled={item.quantity >= item.stock}
                                                        >
                                                            <Plus size={14} />
                                                        </button>
                                                    </div>

                                                    <div className="text-right">
                                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-0.5 block">Subtotal</span>
                                                        <span className="text-lg font-black text-deep-green">₹{item.price * item.quantity}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}

                                <div className="p-8 rounded-[2rem] bg-olive-green/5 border border-olive-green/10 flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-olive-green shadow-sm">
                                        <Truck size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-deep-green text-sm uppercase tracking-tighter">Artisan Shipping</h4>
                                        <p className="text-xs font-bold text-gray-500">Your treasures are carefully packed and shipped by rural entrepreneurs.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Summary */}
                            <div className="lg:w-1/3">
                                <Card className="p-8 border-0 shadow-2xl shadow-gray-200/50 bg-white sticky top-24 rounded-[2.5rem]">
                                    <h2 className="text-2xl font-black text-deep-green mb-8">Summary</h2>

                                    <div className="space-y-6 mb-8">
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Subtotal</span>
                                            <span className="text-lg font-black text-deep-green">₹{cartTotal}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Shipping</span>
                                            <span className="text-lg font-black text-olive-green">FREE</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Tax</span>
                                            <span className="text-lg font-black text-deep-green">₹0</span>
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-gray-100 mb-10">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <span className="text-[10px] font-black text-terracotta uppercase tracking-[0.2em] mb-1 block">Total Amount</span>
                                                <span className="text-4xl font-black text-deep-green">₹{cartTotal}</span>
                                            </div>
                                            <div className="text-right">
                                                <div className="flex items-center gap-1 text-green-600 font-black text-[10px] uppercase">
                                                    <ShieldCheck size={14} />
                                                    Secure Payment
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <Button
                                        size="lg"
                                        className="w-full h-16 text-lg font-black shadow-xl shadow-terracotta/20"
                                        onClick={() => navigate('/checkout')}
                                    >
                                        Proceed to Checkout
                                    </Button>

                                    <div className="mt-8 grid grid-cols-2 gap-4">
                                        <div className="text-center opacity-40 grayscale hover:grayscale-0 transition-opacity">
                                            <p className="text-[10px] font-black uppercase tracking-widest">Powered by Stripe</p>
                                        </div>
                                        <div className="text-center opacity-40 grayscale hover:grayscale-0 transition-opacity">
                                            <p className="text-[10px] font-black uppercase tracking-widest">UPI Protected</p>
                                        </div>
                                    </div>
                                </Card>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Cart;
