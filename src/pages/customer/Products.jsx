import React, { useState } from 'react';
import Header from '../../components/layout/Header';
import ProductCard from '../../components/customer/ProductCard';
import { api } from '../../services/api';
import { Search, SlidersHorizontal, Loader2, X } from 'lucide-react';
import Button from '../../components/ui/Button';

const Products = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const data = await api.products.getAll();
                setProducts(data);
            } catch (error) {
                console.error("Error fetching products:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];

    const filteredProducts = products.filter(product => {
        if (!product) return false;
        const name = (product.name || '').toLowerCase();
        const description = (product.description || '').toLowerCase();
        const category = product.category || 'Uncategorized';
        const matchesSearch = name.includes(searchTerm.toLowerCase()) || description.includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'All' || category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="min-h-screen bg-soft-cream flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-screen-xl mx-auto px-6">
                    {/* Header Section */}
                    <div className="mb-16 text-center lg:text-left">
                        <h1 className="text-4xl md:text-6xl font-black text-deep-green mb-6 leading-tight">
                            Rural <span className="text-terracotta">Treasures</span>
                        </h1>
                        <p className="text-gray-500 font-medium text-lg max-w-2xl">
                            Explore authentic, handmade creations directly from India's talented rural artisans.
                            Each piece is a celebration of heritage and skill.
                        </p>
                    </div>

                    {/* Filter & Search Bar - Premium Layout */}
                    <div className="mb-12 space-y-8">
                        <div className="flex flex-col lg:flex-row items-center gap-6">
                            {/* Search */}
                            <div className="relative flex-grow w-full">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-terracotta transition-colors" size={20} />
                                <input
                                    type="text"
                                    placeholder="Search by name, category, or artisan..."
                                    className="w-full bg-white border-0 shadow-lg shadow-gray-200/50 rounded-2xl h-16 pl-14 pr-6 text-gray-700 font-medium placeholder:text-gray-400 focus:ring-2 focus:ring-terracotta/20 outline-none transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm('')}
                                        className="absolute right-5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                )}
                            </div>

                            {/* Category Filter Desktop */}
                            <div className="flex items-center gap-3 overflow-x-auto pb-2 lg:pb-0 no-scrollbar">
                                <div className="p-3 bg-white rounded-xl shadow-md mr-2">
                                    <SlidersHorizontal size={20} className="text-terracotta" />
                                </div>
                                {categories.map(category => (
                                    <button
                                        key={category}
                                        onClick={() => setSelectedCategory(category)}
                                        className={`px-6 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300 shadow-sm ${selectedCategory === category
                                            ? 'bg-terracotta text-white shadow-terracotta/20 scale-105'
                                            : 'bg-white text-gray-500 hover:text-terracotta border border-gray-100'
                                            }`}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Result Counter */}
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                                Showing {filteredProducts.length} Results
                            </p>
                        </div>
                    </div>

                    {/* Content Grid */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-32 space-y-6">
                            <div className="relative">
                                <Loader2 className="w-16 h-16 text-terracotta animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-2 h-2 bg-terracotta rounded-full animate-ping"></div>
                                </div>
                            </div>
                            <p className="text-gray-500 font-black uppercase tracking-[0.2em] text-sm">Loading Traditions...</p>
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                            {filteredProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-32 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-gray-200">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8">
                                <Search size={40} className="text-gray-300" />
                            </div>
                            <h3 className="text-2xl font-bold text-deep-green mb-4">No treasures found</h3>
                            <p className="text-gray-500 font-medium mb-8">Try adjusting your search or category filters.</p>
                            <Button variant="outline" onClick={() => { setSearchTerm(''); setSelectedCategory('All'); }}>
                                Clear All Filters
                            </Button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Products;
