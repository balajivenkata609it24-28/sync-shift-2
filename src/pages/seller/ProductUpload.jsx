import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Camera, DollarSign, Tag, Sparkles, Loader2, CheckCircle } from 'lucide-react';
import { analyzeImage, generateCaption, suggestPrice, predictDemand, generateProductDescription } from '../../services/ai';
import { sellerStorage as storage, sellerAuth as auth } from '../../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { api } from '../../services/api';

const ProductUpload = ({ user: propUser, onSuccess }) => {
    const navigate = useNavigate();
    const [product, setProduct] = useState({
        name: '',
        description: '',
        category: '',
        price: '',
        stock: '',
        images: []
    });

    const [loadingAuth, setLoadingAuth] = useState(true);
    const [user, setUser] = useState(null);

    React.useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((u) => {
            setUser(u);
            setLoadingAuth(false);
        });
        return () => unsubscribe();
    }, []);

    const [selectedFile, setSelectedFile] = useState(null);

    const [aiState, setAiState] = useState({
        isAnalyzing: false,
        isPublishing: false,
        analysisComplete: false,
        priceSuggestion: null,
        demandPrediction: null,
        error: null
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProduct(prev => {
            const updated = { ...prev, [name]: value };
            // If user changes category or name and description is blank, auto-fill tailored description
            if ((name === 'category' || name === 'name') && value && !prev.description) {
                updated.description = generateProductDescription(
                    name === 'name' ? value : prev.name,
                    name === 'category' ? value : prev.category
                );
            }
            return updated;
        });
    };

    const handleGenerateDescription = () => {
        const desc = generateProductDescription(
            product.name || 'Handcrafted Craft',
            product.category || 'Art'
        );
        setProduct(prev => ({ ...prev, description: desc }));
    };

    const handleImageChange = async (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setSelectedFile(file); // Store for manual retry
            const imageUrl = URL.createObjectURL(file);
            setProduct(prev => ({
                ...prev,
                images: [...prev.images, imageUrl]
            }));

            // Trigger AI Analysis
            await runAiAnalysis(file);
        }
    };

    const runAiAnalysis = async (file) => {
        console.log("Starting AI Analysis for file:", file.name);
        setAiState(prev => ({ ...prev, isAnalyzing: true, analysisComplete: false, error: null }));

        try {
            // 1. Image Recognition
            console.log("Calling analyzeImage...");
            const analysis = await analyzeImage(file);
            console.log("AI Analysis Result:", analysis);

            // 2. Market Context (Demand Prediction)
            console.log("Calling predictDemand for category:", analysis.category);
            const demand = await predictDemand(analysis.category);
            console.log("Demand Prediction Result:", demand);

            // Update State with AI Suggestions
            setProduct(prev => ({
                ...prev,
                name: analysis.name || prev.name,
                category: analysis.category || prev.category,
                description: analysis.description || prev.description,
                price: analysis.suggestedPrice || prev.price
            }));

            const suggestedPrice = Number(analysis.suggestedPrice) || 0;

            setAiState({
                isAnalyzing: false,
                analysisComplete: true,
                priceSuggestion: suggestedPrice > 0 ? {
                    suggested: suggestedPrice,
                    min: Math.floor(suggestedPrice * 0.8),
                    max: Math.floor(suggestedPrice * 1.2)
                } : null,
                demandPrediction: demand,
                error: null
            });

        } catch (error) {
            console.error("AI Analysis failed:", error);
            setAiState(prev => ({
                ...prev,
                isAnalyzing: false,
                error: error.message || "Something went wrong with the AI analysis. Please try again or fill in manually."
            }));
        }
    };

    const applyPrice = (price) => {
        setProduct(prev => ({ ...prev, price: price }));
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        if (!product.name || !product.price || !product.category) {
            alert("Please fill in all required fields (Name, Price, Category).");
            return;
        }

        const activeUser = propUser || user || auth.currentUser;
        const sellerId = activeUser?.uid || "anonymous_seller";
        const sellerName = activeUser?.displayName || activeUser?.email || "Rural Artisan";

        // Helper to convert file to Base64
        const fileToBase64 = (file) => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });

        try {
            setAiState(prev => ({ ...prev, isPublishing: true }));

            let downloadUrl = '';
            if (selectedFile) {
                // Try fast Base64 conversion directly (instantaneous)
                try {
                    downloadUrl = await fileToBase64(selectedFile);
                } catch (b64Err) {
                    console.warn("Base64 failed, trying remote storage...", b64Err);
                    const storageRef = ref(storage, `products/${Date.now()}_${selectedFile.name}`);
                    const uploadResult = await uploadBytes(storageRef, selectedFile);
                    downloadUrl = await getDownloadURL(uploadResult.ref);
                }
            } else if (product.images && product.images.length > 0) {
                downloadUrl = product.images[0];
            } else {
                downloadUrl = 'https://images.unsplash.com/photo-1590736704728-f4730bb30770?q=80&w=800';
            }

            // 2. Prepare Product Data
            const productData = {
                name: product.name,
                description: product.description || 'Authentic artisan product.',
                category: product.category,
                price: Number(product.price),
                stock: Number(product.stock) || 1,
                image: downloadUrl,
                sellerId: sellerId,
                sellerName: sellerName,
                status: 'active'
            };

            // Save to Seller Database (MongoDB)
            const savedProduct = await api.products.create(productData);

            console.log("🚀 Product successfully saved to Seller MongoDB:", savedProduct);
            alert("Product Published Successfully! It is now live for customers.");

            if (onSuccess) {
                onSuccess(savedProduct);
            } else {
                navigate('/seller/products');
            }
        } catch (error) {
            console.error("Error publishing product:", error);
            alert("Failed to publish product: " + error.message);
        } finally {
            setAiState(prev => ({ ...prev, isPublishing: false }));
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Add New Product</h1>

            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Image Upload Section */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Product Images</label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:bg-gray-50 transition cursor-pointer relative">
                            <input
                                type="file"
                                onChange={handleImageChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                accept="image/*"
                            />
                            <div className="flex flex-col items-center">
                                <Upload className="w-12 h-12 text-gray-400 mb-2" />
                                <p className="text-gray-500">Click or drag images here</p>
                                <p className="text-xs text-gray-400 mt-2">Supports JPG, PNG</p>
                            </div>
                        </div>

                        {/* Preview */}
                        <div className="flex gap-2 mt-4 overflow-x-auto">
                            {product.images.map((img, index) => (
                                <div key={index} className="w-20 h-20 rounded-lg overflow-hidden border">
                                    <img src={img} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>

                        {/* AI Analysis Status */}
                        <div className="mt-6">
                            {aiState.isAnalyzing && (
                                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100 flex items-center gap-3">
                                    <Loader2 className="animate-spin text-blue-600" size={20} />
                                    <span className="text-blue-700 font-medium">AI is analyzing your product...</span>
                                </div>
                            )}

                            {aiState.isPublishing && (
                                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100 flex items-center gap-3">
                                    <Loader2 className="animate-spin text-orange-600" size={20} />
                                    <span className="text-orange-700 font-medium">Publishing your product to the marketplace...</span>
                                </div>
                            )}

                            {aiState.analysisComplete && (
                                <div className="space-y-4">
                                    <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                                        <h3 className="text-sm font-semibold text-green-800 mb-2 flex items-center gap-2">
                                            <Sparkles size={16} /> AI Analysis Complete
                                        </h3>
                                        <div className="text-xs text-green-700 space-y-1">
                                            <p><span className="font-semibold">Detected Name:</span> {product.name}</p>
                                            <p><span className="font-semibold">Category:</span> {product.category}</p>
                                            <p><span className="font-semibold">Description:</span> Generated automatically.</p>
                                        </div>
                                    </div>

                                    {/* Demand Prediction */}
                                    {aiState.demandPrediction && (
                                        <div className={`p-4 rounded-lg border ${aiState.demandPrediction.bg} ${aiState.demandPrediction.color.replace('text', 'border')}`}>
                                            <h3 className={`text-sm font-semibold mb-1 ${aiState.demandPrediction.color}`}>
                                                Market Demand: {aiState.demandPrediction.level} ({aiState.demandPrediction.score}%)
                                            </h3>
                                            <p className="text-xs opacity-90">{aiState.demandPrediction.message}</p>
                                        </div>
                                    )}

                                    {/* Pricing Engine */}
                                    {aiState.priceSuggestion && (
                                        <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                                            <h3 className="text-sm font-semibold text-orange-800 mb-2 flex items-center gap-2">
                                                <DollarSign size={16} /> Pricing Suggestion
                                            </h3>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-600">Range: ₹{aiState.priceSuggestion.min} - ₹{aiState.priceSuggestion.max}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => applyPrice(aiState.priceSuggestion.suggested)}
                                                    className="bg-orange-200 text-orange-800 px-3 py-1 rounded hover:bg-orange-300 transition text-xs font-medium"
                                                >
                                                    Apply ₹{aiState.priceSuggestion.suggested}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {aiState.error && (
                                <div className="p-4 bg-red-50 rounded-lg border border-red-100 mt-4">
                                    <h3 className="text-sm font-semibold text-red-800 mb-2 flex items-center justify-between">
                                        Analysis Failed
                                        {selectedFile && (
                                            <button
                                                type="button"
                                                onClick={() => runAiAnalysis(selectedFile)}
                                                className="text-xs bg-red-200 hover:bg-red-300 text-red-800 px-2 py-1 rounded transition"
                                            >
                                                Try Again
                                            </button>
                                        )}
                                    </h3>
                                    <p className="text-xs text-red-700">{aiState.error}. Try checking your API key or fill the details manually.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Product Details Form */}
                    <div className="space-y-6">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Product Name</label>
                            <input
                                type="text"
                                name="name"
                                value={product.name}
                                onChange={handleChange}
                                placeholder="e.g., Handwoven Cotton Saree"
                                className="w-full px-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Category</label>
                            <select
                                name="category"
                                value={product.category}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            >
                                <option value="">Select Category</option>
                                <option value="Clothing">Clothing</option>
                                <option value="Home Decor">Home Decor</option>
                                <option value="Food">Food</option>
                                <option value="Accessories">Accessories</option>
                                <option value="Art">Art</option>
                            </select>
                            {aiState.analysisComplete && (
                                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                    <CheckCircle size={12} /> Auto-detected by AI
                                </p>
                            )}
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-gray-700 font-medium">Description</label>
                                <button
                                    type="button"
                                    onClick={handleGenerateDescription}
                                    className="text-xs bg-orange-50 text-terracotta hover:bg-orange-100 border border-orange-200 px-3 py-1 rounded-lg transition font-semibold flex items-center gap-1.5"
                                >
                                    <Sparkles size={14} /> Auto-Generate with AI
                                </button>
                            </div>
                            <textarea
                                name="description"
                                value={product.description}
                                onChange={handleChange}
                                rows="5"
                                placeholder="Describe your product image, authentic materials, and rural craftsmanship..."
                                className="w-full px-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            />
                            {product.description && (
                                <p className="text-xs text-green-600 mt-1 flex items-center gap-1 font-medium">
                                    <Sparkles size={12} /> Tailored to product craft & category
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Price (₹)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <DollarSign className="h-4 w-4 text-gray-400" />
                                    </div>
                                    <input
                                        type="number"
                                        name="price"
                                        value={product.price}
                                        onChange={handleChange}
                                        className="w-full pl-10 px-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Stock</label>
                                <input
                                    type="number"
                                    name="stock"
                                    value={product.stock}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={aiState.isPublishing}
                            className="w-full bg-terracotta text-white py-3 rounded-lg hover:bg-orange-600 transition font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {aiState.isPublishing ? (
                                <>
                                    <Loader2 className="animate-spin" size={20} />
                                    Publishing...
                                </>
                            ) : (
                                "Publish Product"
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ProductUpload;
