import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../../components/layout/Header';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { ShoppingCart, Star, ShieldCheck, Truck, ArrowLeft, Loader2, Heart, Share2, Info, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const ProductDetail = () => {
    const { id } = useParams();
    const { cart, addToCart } = useCart();
    const { addToast } = useToast();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isWishlisted, setIsWishlisted] = useState(false);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const data = await api.products.getById(id);
                setProduct({ ...data, dbSource: data.dbSource || 'seller' });
            } catch (error) {
                console.error("Error fetching product:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = () => {
        addToCart(product);
        addToast(`Added ${product.name} to cart!`, 'success');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-soft-cream flex flex-col">
                <Header />
                <div className="flex-grow flex flex-col items-center justify-center p-8">
                    <div className="relative">
                        <Loader2 className="w-16 h-16 text-terracotta animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-2 h-2 bg-terracotta rounded-full animate-ping"></div>
                        </div>
                    </div>
                    <p className="text-gray-500 font-black uppercase tracking-[0.2em] text-sm mt-6">Unveiling Craftsmanship...</p>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-soft-cream flex flex-col">
                <Header />
                <div className="flex-grow flex flex-col items-center justify-center p-8 selection:bg-terracotta selection:text-white">
                    <div className="w-24 h-24 bg-white/50 backdrop-blur-sm rounded-full flex items-center justify-center mb-8 border border-gray-100 shadow-xl">
                        <Info size={40} className="text-gray-300" />
                    </div>
                    <h2 className="text-3xl font-black text-deep-green mb-4">Product Not Found</h2>
                    <p className="text-gray-500 font-medium mb-8 max-w-md text-center">We couldn't find the rural treasure you're looking for. It might have been moved or is currently unavailable.</p>
                    <Link to="/products">
                        <Button variant="outline" icon={ArrowLeft}>Explore Products</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-soft-cream flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-screen-xl mx-auto px-6">
                    {/* Breadcrumbs / Back Navigation */}
                    <div className="flex items-center justify-between mb-10">
                        <Link to="/products" className="group flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-terracotta transition-colors uppercase tracking-widest">
                            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center group-hover:bg-terracotta group-hover:text-white transition-all shadow-sm">
                                <ArrowLeft size={16} />
                            </div>
                            Back to Gallery
                        </Link>
                        <div className="flex gap-3">
                            <button className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-gray-400 hover:text-terracotta transition-all shadow-sm border border-gray-100">
                                <Share2 size={18} />
                            </button>
                            <button
                                onClick={() => setIsWishlisted(!isWishlisted)}
                                className={`w-10 h-10 rounded-xl bg-white flex items-center justify-center transition-all shadow-sm border border-gray-100 ${isWishlisted ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                            >
                                <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
                            </button>
                        </div>
                    </div>

                    <Card className="p-0 border-0 shadow-2xl shadow-gray-200/50 overflow-hidden bg-white/80 backdrop-blur-xl rounded-[3rem]">
                        <div className="lg:flex">
                            {/* Visuals Section */}
                            <div className="lg:w-1/2 relative">
                                <div className="aspect-[4/5] overflow-hidden group">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                                    />
                                    {/* Abstract Overlay Decorations */}
                                    <div className="absolute top-8 left-8">
                                        <div className="px-4 py-2 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                            <span className="text-[10px] font-black uppercase text-gray-600 tracking-tighter">Artisan Verified</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Details Section */}
                            <div className="lg:w-1/2 p-8 lg:p-16 flex flex-col">
                                <div className="mb-10">
                                    <div className="flex items-center gap-4 mb-4">
                                        <span className="px-3 py-1 bg-terracotta/10 text-terracotta text-[10px] font-black uppercase tracking-[0.2em] rounded-full">
                                            {product.category || 'Limited Edition'}
                                        </span>
                                        <div className="flex items-center gap-1 text-amber-400">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={14} fill={i < 4 ? 'currentColor' : 'none'} />
                                            ))}
                                            <span className="text-xs font-bold text-gray-400 ml-2">4.9 (124)</span>
                                        </div>
                                    </div>
                                    <h1 className="text-4xl lg:text-5xl font-black text-deep-green leading-tight mb-6">
                                        {product.name}
                                    </h1>
                                    <p className="text-lg text-gray-500 font-medium leading-relaxed max-w-xl">
                                        {product.description}
                                    </p>
                                </div>

                                {/* Price & Stock Block */}
                                <div className="p-8 bg-soft-cream/50 rounded-[2.5rem] border border-gray-50 mb-10">
                                    <div className="flex items-end justify-between gap-4">
                                        <div>
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Selling Price</span>
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-5xl font-black text-deep-green">₹{product.price}</span>
                                                <span className="text-gray-400 line-through font-bold">₹{(product.price * 1.2).toFixed(0)}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white rounded-full shadow-sm text-[10px] font-black text-gray-600 border border-gray-100">
                                                <CheckCircle2 size={12} className={product.stock > 0 ? "text-green-500" : "text-red-500"} />
                                                {product.stock > 0 ? `${product.stock} In Stock` : 'Out of Stock'}
                                            </div>
                                            <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-tighter">Limited supply from rural artisans</p>
                                        </div>
                                    </div>
                                </div>

                                 {/* Actions */}
                                 {(() => {
                                     const cartItem = product ? cart.items.find(item => item.id === product.id) : null;
                                     const isMaxStockReached = cartItem ? cartItem.quantity >= product.stock : false;
                                     return (
                                         <div className="flex flex-col sm:flex-row gap-4 mb-10">
                                             <Button
                                                 size="lg"
                                                 className="flex-grow h-16 text-lg px-8 shadow-xl shadow-terracotta/20"
                                                 icon={ShoppingCart}
                                                 onClick={handleAddToCart}
                                                 disabled={product.stock <= 0 || isMaxStockReached}
                                             >
                                                 {product.stock <= 0 
                                                     ? 'Out of Stock' 
                                                     : isMaxStockReached 
                                                         ? 'Limit Reached (In Cart)' 
                                                         : 'Add to Cart'}
                                             </Button>
                                             <Button
                                                 variant="outline"
                                                 size="lg"
                                                 className="h-16 text-lg bg-white border-2 border-gray-100 hover:border-terracotta group"
                                                 disabled={product.stock <= 0 || isMaxStockReached}
                                             >
                                                 Buy Now
                                             </Button>
                                         </div>
                                     );
                                 })()}

                                {/* Trust Metrics Grid */}
                                <div className="grid grid-cols-2 gap-6 pb-10 border-b border-gray-100 mb-10">
                                    <div className="flex gap-4 items-center">
                                        <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600">
                                            <ShieldCheck size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-black text-deep-green uppercase tracking-tighter">Quality First</h4>
                                            <p className="text-xs font-bold text-gray-400">100% Authentic</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 items-center">
                                        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                                            <Truck size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-black text-deep-green uppercase tracking-tighter">Safe Shipping</h4>
                                            <p className="text-xs font-bold text-gray-400">Nationwide India</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Seller Information */}
                                <div className="flex items-center justify-between p-6 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group/seller">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-2xl bg-soft-cream flex items-center justify-center border-4 border-white shadow-lg overflow-hidden relative">
                                            {product.sellerImage ? (
                                                <img src={product.sellerImage} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-terracotta/20 to-olive-green/20"></div>
                                            )}
                                            <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white p-1 rounded-full border-2 border-white z-10">
                                                <CheckCircle2 size={10} fill="currentColor" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-deep-green group-hover/seller:text-terracotta transition-colors leading-none mb-1">
                                                {product.sellerName || "Rural Artisan"}
                                            </h3>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Master Craftsman • Verified</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" className="text-terracotta font-black text-xs uppercase tracking-widest px-4 h-10 hover:bg-terracotta/5">View Profile</Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>
            </main>
        </div>
    );
};

export default ProductDetail;
