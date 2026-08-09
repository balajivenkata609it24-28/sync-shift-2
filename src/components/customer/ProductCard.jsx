import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import Card from '../ui/Card';
import Button from '../ui/Button';

const ProductCard = ({ product }) => {
    const { cart, addToCart } = useCart();
    const { addToast } = useToast();

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product);
        addToast(`Added ${product.name} to cart!`, 'success');
    };

    return (
        <Card className="group flex flex-col h-full border-0 shadow-lg shadow-gray-200/50 hover:shadow-xl hover:shadow-gray-300/60 p-0 overflow-hidden bg-white">
            {/* Image Section */}
            <div className="relative aspect-[4/5] overflow-hidden">
                <Link to={`/products/${product.id}`} className="block h-full">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                </Link>

                {/* Floating Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-[10px] font-black uppercase text-terracotta rounded-full shadow-sm border border-white/50">
                        {product.category || 'Traditional'}
                    </span>
                    {product.stock <= 0 && (
                        <span className="px-3 py-1 bg-red-500 text-[10px] font-black uppercase text-white rounded-full shadow-lg animate-pulse">
                            Out of Stock
                        </span>
                    )}
                </div>

                <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-white transition-all shadow-sm opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 duration-300">
                    <Heart size={18} />
                </button>

                {/* Quick Add Overlay */}
                {(() => {
                    const cartItem = cart.items.find(item => item.id === product.id);
                    const isMaxStockReached = cartItem ? cartItem.quantity >= product.stock : false;
                    return (
                        <div className="absolute inset-x-0 bottom-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                            <Button
                                onClick={handleAddToCart}
                                className={`w-full bg-white/95 backdrop-blur-md text-deep-green hover:bg-white border-0 shadow-2xl h-12 text-sm font-bold ${product.stock <= 0 || isMaxStockReached ? 'opacity-50 cursor-not-allowed' : ''}`}
                                icon={ShoppingCart}
                                disabled={product.stock <= 0 || isMaxStockReached}
                            >
                                {product.stock <= 0 
                                    ? 'Sold Out' 
                                    : isMaxStockReached 
                                        ? 'Limit Reached' 
                                        : 'Quick Add'}
                            </Button>
                        </div>
                    );
                })()}
            </div>

            {/* Content Section */}
            <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1 text-amber-400">
                        <Star size={14} className="fill-current" />
                        <span className="text-xs font-bold text-gray-600">4.8</span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Handmade</span>
                </div>

                <Link to={`/products/${product.id}`} className="block mb-3">
                    <h3 className="text-xl font-bold text-deep-green group-hover:text-terracotta transition-colors leading-tight line-clamp-1">
                        {product.name}
                    </h3>
                </Link>

                <p className="text-gray-500 text-sm font-medium line-clamp-2 mb-6 flex-grow leading-relaxed">
                    {product.description}
                </p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                    <div className="flex flex-col">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-tighter mb-0.5">Price</span>
                        <span className="text-2xl font-black text-deep-green">₹{product.price}</span>
                    </div>

                    <div className="flex items-center gap-2 group/seller">
                        <div className="w-8 h-8 rounded-full bg-soft-cream flex items-center justify-center text-terracotta border border-gray-100 overflow-hidden">
                            {product.sellerImage ? (
                                <img src={product.sellerImage} className="w-full h-full object-cover" />
                            ) : (
                                <User size={14} />
                            )}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-gray-400 uppercase leading-none">Artisan</span>
                            <span className="text-xs font-bold text-gray-600 group-hover/seller:text-terracotta transition-colors">{product.sellerName || "Rural Artisan"}</span>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default ProductCard;
