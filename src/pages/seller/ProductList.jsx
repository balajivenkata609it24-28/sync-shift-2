import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, Package } from 'lucide-react';
import { sellerAuth as auth } from '../../services/firebase';
import { api } from '../../services/api';

const ProductList = () => {
    const [myProducts, setMyProducts] = React.useState([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const unsubscribeAuth = auth.onAuthStateChanged((user) => {
            setLoading(true);
            const sellerId = user?.uid || "anonymous_seller";

            console.log("ProductList: Fetching products for seller:", sellerId);

            const fetchSellerProducts = async () => {
                try {
                    const data = await api.products.getAll(sellerId);
                    setMyProducts(data);
                } catch (error) {
                    console.error("Error fetching products:", error);
                } finally {
                    setLoading(false);
                }
            };

            fetchSellerProducts();
        });

        return () => unsubscribeAuth();
    }, []);

    const handleDelete = async (productId) => {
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

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800">My Products</h1>
                <Link
                    to="/seller/products/add"
                    className="flex items-center gap-2 bg-terracotta text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition"
                >
                    <Plus size={20} />
                    <span>Add New</span>
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 text-gray-700 uppercase">
                            <tr>
                                <th className="px-6 py-3">Product</th>
                                <th className="px-6 py-3">Category</th>
                                <th className="px-6 py-3">Price</th>
                                <th className="px-6 py-3">Stock</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {myProducts.map((product) => (
                                <tr key={product.id} className="border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="w-12 h-12 rounded object-cover"
                                            />
                                            <span className="font-medium text-gray-900">{product.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">{product.category}</td>
                                    <td className="px-6 py-4">₹{product.price}</td>
                                    <td className="px-6 py-4">{product.stock}</td>
                                    <td className="px-6 py-4">
                                        {product.stock <= 0 ? (
                                            <span className="px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-red-100 text-red-700">
                                                Out of Stock
                                            </span>
                                        ) : (
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${product.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                {product.status || 'Active'}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-end gap-3">
                                            <button className="text-blue-500 hover:text-blue-700" title="View">
                                                <Eye size={18} />
                                            </button>
                                            <button className="text-gray-500 hover:text-gray-700" title="Edit">
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="text-red-500 hover:text-red-700"
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {loading ? (
                    <div className="p-12 text-center">
                        <div className="animate-spin inline-block w-8 h-8 border-4 border-terracotta border-t-transparent rounded-full mb-4"></div>
                        <p className="text-gray-500 font-medium">Loading your products...</p>
                    </div>
                ) : myProducts.length === 0 ? (
                    <div className="p-12 text-center text-gray-500">
                        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-lg font-medium mb-2">No products found</p>
                        <p className="mb-6 text-sm">Start by adding your first product to the marketplace.</p>
                        <Link
                            to="/seller/products/add"
                            className="inline-flex items-center gap-2 bg-terracotta text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition"
                        >
                            <Plus size={18} />
                            <span>Add First Product</span>
                        </Link>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default ProductList;
