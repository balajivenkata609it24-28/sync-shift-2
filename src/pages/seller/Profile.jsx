import React, { useState, useEffect } from 'react';
import { sellerAuth as auth, sellerStorage as storage } from '../../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { api } from '../../services/api';
import { User, Mail, Phone, MapPin, Edit2, Camera, Loader2, CheckCircle2, Heart } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

const SellerProfile = () => {
    const { addToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        bio: '',
        profileImage: ''
    });

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (user) => {
            if (user) {
                try {
                    const data = await api.sellers.getByUid(user.uid);
                    setProfileData({
                        ...data,
                        email: user.email,
                        address: data.address || '',
                        bio: data.bio || '',
                        profileImage: data.profileImage || ''
                    });
                } catch (error) {
                    console.error("Error fetching profile:", error);
                    // Critical fallback so the page doesn't remain blank
                    setProfileData(prev => ({
                        ...prev,
                        name: user.displayName || 'Artisan',
                        email: user.email,
                        bio: 'Artisan Story (Cloud Connection Error)'
                    }));
                } finally {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        });
        return () => unsubscribe();
    }, []);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        const user = auth.currentUser;
        if (!user) return;

        try {
            await api.sellers.update(user.uid, {
                name: profileData.name,
                phone: profileData.phone,
                address: profileData.address,
                bio: profileData.bio
            });
            addToast("Profile updated successfully!", "success");
        } catch (error) {
            console.error("Error updating profile:", error);
            addToast("Failed to update profile", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const user = auth.currentUser;
        if (!user) return;

        setSaving(true);
        try {
            const storageRef = ref(storage, `seller_profiles/${user.uid}/${file.name}`);
            await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(storageRef);

            await api.sellers.update(user.uid, { profileImage: downloadURL });

            setProfileData(prev => ({ ...prev, profileImage: downloadURL }));
            addToast("Profile picture updated!", "success");
        } catch (error) {
            console.error("Error uploading image:", error);
            addToast("Failed to upload image", "error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="animate-spin text-terracotta" size={48} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 text-[10px] font-black text-terracotta uppercase tracking-[0.2em]">
                    <User size={14} />
                    Account Settings
                </div>
                <h1 className="text-4xl font-black text-deep-green leading-tight">
                    Seller <span className="text-terracotta">Profile</span>
                </h1>
                <p className="text-sm font-bold text-gray-400">Manage your business identity and personal story</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Avatar & Summary */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="text-center p-8 bg-white border-0 shadow-xl rounded-[2.5rem]">
                        <div className="relative inline-block group mb-6">
                            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-soft-cream shadow-inner bg-gray-50 flex items-center justify-center">
                                {profileData.profileImage ? (
                                    <img src={profileData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={64} className="text-gray-300" />
                                )}
                            </div>
                            <label className="absolute bottom-1 right-1 bg-terracotta text-white p-2 rounded-full cursor-pointer shadow-lg hover:scale-110 transition-transform">
                                <Camera size={18} />
                                <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
                            </label>
                        </div>
                        <h2 className="text-2xl font-black text-deep-green mb-1">{profileData.name}</h2>
                        <p className="text-xs font-bold text-terracotta uppercase tracking-widest mb-6">Verified Artisan</p>

                        <div className="flex justify-center gap-4 border-t pt-6">
                            <div className="text-center">
                                <p className="text-sm font-black text-deep-green">12</p>
                                <p className="text-[10px] text-gray-400 uppercase font-black">Products</p>
                            </div>
                            <div className="w-px h-8 bg-gray-100 self-center"></div>
                            <div className="text-center">
                                <p className="text-sm font-black text-deep-green">4.8</p>
                                <p className="text-[10px] text-gray-400 uppercase font-black">Rating</p>
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-deep-green text-white p-8 rounded-[2.5rem] border-0 shadow-xl overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-[5rem]"></div>
                        <Heart size={24} className="text-terracotta mb-4" />
                        <h3 className="text-xl font-bold mb-4">Artisan's Impact</h3>
                        <p className="text-sm text-gray-300 leading-relaxed italic">
                            "Every product I create carries a piece of my heritage and my dreams for a better future."
                        </p>
                    </Card>
                </div>

                {/* Right Column: Information Forms */}
                <div className="lg:col-span-2 space-y-6">
                    <form onSubmit={handleUpdateProfile}>
                        <Card className="p-8 bg-white border-0 shadow-xl rounded-[2.5rem] space-y-8">
                            <div className="flex items-center justify-end">
                                {saving && <Loader2 className="animate-spin text-terracotta" size={20} />}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute top-3 left-4 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            value={profileData.name}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-terracotta transition-all font-bold text-deep-green"
                                            placeholder="Enter your name"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute top-3 left-4 text-gray-400" size={18} />
                                        <input
                                            type="email"
                                            value={profileData.email}
                                            readOnly
                                            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-2xl font-bold text-deep-green shadow-sm"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute top-3 left-4 text-gray-400" size={18} />
                                        <input
                                            type="tel"
                                            value={profileData.phone}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-terracotta transition-all font-bold text-deep-green"
                                            placeholder="Enter phone number"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">Business Location</label>
                                    <div className="relative">
                                        <MapPin className="absolute top-3 left-4 text-gray-400" size={18} />
                                        <input
                                            type="text"
                                            value={profileData.address}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, address: e.target.value }))}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-2xl focus:ring-2 focus:ring-terracotta transition-all font-bold text-deep-green"
                                            placeholder="City, State"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block ml-1">My Story (Bio)</label>
                                <textarea
                                    value={profileData.bio}
                                    onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                                    className="w-full p-6 bg-gray-50 border-0 rounded-[2rem] focus:ring-2 focus:ring-terracotta transition-all font-bold text-deep-green min-h-[150px] resize-none leading-relaxed"
                                    placeholder="Share your journey, your craft, and your inspiration with your customers..."
                                />
                            </div>

                            <div className="pt-4">
                                <Button
                                    type="submit"
                                    fullWidth
                                    disabled={saving}
                                    className="bg-terracotta hover:bg-orange-600 h-14 rounded-2xl text-xs uppercase font-black tracking-widest shadow-lg shadow-terracotta/20"
                                >
                                    {saving ? <Loader2 className="animate-spin" /> : "Save Profile Changes"}
                                </Button>
                            </div>
                        </Card>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SellerProfile;
