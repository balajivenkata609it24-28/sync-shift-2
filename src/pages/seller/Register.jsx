import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Upload, User, Mail, Phone, Lock, FileText, Loader2, CheckCircle } from 'lucide-react';
import { sellerAuth as auth, sellerStorage as storage } from '../../services/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { api } from '../../services/api';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '../../context/ToastContext';

const SellerRegister = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [fileName, setFileName] = useState('');

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        idProof: null
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFormData(prev => ({ ...prev, idProof: e.target.files[0] }));
            setFileName(e.target.files[0].name);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            addToast("Passwords do not match", 'error');
            return;
        }

        if (!formData.idProof) {
            addToast("Please upload a valid ID Proof", 'error');
            return;
        }

        setLoading(true);
        addToast("Creating account...", 'info');

        try {
            // 1. Create Auth User
            console.log("Step 1: Creating Auth User...");
            const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
            const user = userCredential.user;
            console.log("Auth User Created:", user.uid);

            // 2. Upload ID Proof
            let idProofUrl = '';
            console.log("Step 2: Uploading ID Proof to Storage...");
            addToast("Uploading ID document...", 'info');

            if (storage) {
                try {
                    const storageRef = ref(storage, `id_proofs/${user.uid}/${formData.idProof.name}`);

                    // Add a timeout to prevent long hangs on CORS retries
                    const uploadPromise = uploadBytes(storageRef, formData.idProof);
                    const timeoutPromise = new Promise((_, reject) =>
                        setTimeout(() => reject(new Error("Timeout")), 5000)
                    );

                    const snapshot = await Promise.race([uploadPromise, timeoutPromise]);
                    console.log("File Uploaded:", snapshot);
                    idProofUrl = await getDownloadURL(storageRef);
                    console.log("File URL:", idProofUrl);
                } catch (storageError) {
                    console.error("Storage Error:", storageError);

                    if (storageError.message === "Timeout") {
                        addToast("Upload taking too long (CORS?). Proceeding anyway.", 'warning');
                    } else if (storageError.message.toLowerCase().includes('cors') || storageError.code === 'storage/retry-limit-exceeded') {
                        addToast("CORS Blocked Upload. See STORAGE_CORS_FIX.md.", 'warning', 10000);
                    } else {
                        addToast("ID Upload Failed but proceeding.", 'warning');
                    }

                    idProofUrl = "https://mock-url.com/id-proof.jpg";
                }
            } else {
                console.warn("Storage not initialized.");
                idProofUrl = "https://mock-url.com/id-proof.jpg";
            }

            // 3. Create Seller Profile in MongoDB
            console.log("Step 3: Saving Profile to MongoDB...");
            addToast("Saving profile...", 'info');

            await api.sellers.createOrUpdate({
                uid: user.uid,
                name: formData.fullName,
                email: formData.email,
                phone: formData.phone,
                idProofUrl: idProofUrl,
                isVerified: false,
                role: 'seller'
            });
            console.log("MongoDB Profile Saved");

            // 4. Update Auth Profile (Non-blocking as it's secondary)
            console.log("Step 4: Updating Auth Profile (async)...");
            updateProfile(user, { displayName: formData.fullName })
                .then(() => console.log("Auth Profile Updated"))
                .catch(err => console.error("Profile update failed but ignored:", err));

            console.log("Registration Successful, initiating navigation...");
            addToast("Success! Directing to your dashboard...", 'success');

            // Clear loading immediately to stop the "circling"
            setLoading(false);

            // Try React Router navigation first
            navigate('/seller/dashboard');

            // Fallback hard redirect after 500ms if navigation didn't work
            setTimeout(() => {
                if (window.location.pathname !== '/seller/dashboard') {
                    console.log("React Router nav seemed slow/failed, forcing hard redirect...");
                    window.location.href = '/seller/dashboard';
                }
            }, 500);

        } catch (error) {
            console.error("Seller Registration Error:", error);
            addToast(`Error: ${error.message}`, 'error');
            setLoading(false); // Ensure loading is off on error too
        } finally {
            // Extra safety to ensure loading is off
            setTimeout(() => setLoading(false), 2000);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Image/Info */}
            <div className="hidden lg:flex w-1/2 bg-olive-green text-white flex-col justify-center px-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-black opacity-20 z-0"></div>
                <div className="relative z-10">
                    <h2 className="text-4xl font-bold mb-6">Be Your Own Boss</h2>
                    <p className="text-xl mb-8 text-indigo-100">Join a community of 50,000+ women entrepreneurs transforming their lives.</p>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <CheckCircle className="text-terracotta" /> <span>Access to AI Business Tools</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <CheckCircle className="text-terracotta" /> <span>Connect with Global Buyers</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <CheckCircle className="text-terracotta" /> <span>Guaranteed Payments</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
                <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-gray-100">
                    <div className="text-center mb-8">
                        <h2 className="text-2xl font-bold text-gray-900">Seller Registration</h2>
                        <p className="text-gray-500 text-sm mt-1">Start your selling journey today</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="relative">
                            <User className="absolute top-3 left-3 text-gray-400" size={20} />
                            <input
                                type="text"
                                name="fullName"
                                placeholder="Full Name"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            />
                        </div>

                        <div className="relative">
                            <Mail className="absolute top-3 left-3 text-gray-400" size={20} />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email Address"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            />
                        </div>

                        <div className="relative">
                            <Phone className="absolute top-3 left-3 text-gray-400" size={20} />
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Phone Number"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute top-3 left-3 text-gray-400" size={20} />
                            <input
                                type="password"
                                name="password"
                                placeholder="Password"
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            />
                        </div>

                        <div className="relative">
                            <Lock className="absolute top-3 left-3 text-gray-400" size={20} />
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm Password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-terracotta focus:border-terracotta"
                                required
                            />
                        </div>

                        {/* ID Proof Upload */}
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:bg-gray-50 transition relative">
                            <input
                                type="file"
                                onChange={handleFileChange}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                accept="image/*,.pdf"
                                required
                            />
                            <div className="flex flex-col items-center">
                                <FileText className="w-8 h-8 text-gray-400 mb-2" />
                                <span className="text-sm font-medium text-gray-700">{fileName || "Upload ID Proof (Aadhaar/PAN)"}</span>
                                <span className="text-xs text-gray-500 mt-1">PDF, JPG, PNG up to 5MB</span>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-terracotta text-white py-3 rounded-lg hover:bg-orange-600 transition font-semibold flex justify-center items-center"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : "Register as Seller"}
                        </button>
                    </form>

                    <p className="text-center mt-6 text-sm text-gray-600">
                        Already have an account? <Link to="/seller/login" className="text-terracotta font-medium hover:underline">Login here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SellerRegister;
