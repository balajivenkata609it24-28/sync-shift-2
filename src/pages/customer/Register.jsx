import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../../components/layout/Header';
import { registerCustomer } from '../../services/auth';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { User, Mail, Lock, UserPlus, ArrowRight, Sparkles } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await registerCustomer(email, password);
            // In a real app, you'd also save the name to Firestore here
            addToast('Account created successfully!', 'success');
            navigate('/');
        } catch (err) {
            addToast(err.message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-soft-cream flex flex-col selection:bg-terracotta selection:text-white">
            <Header />
            <div className="flex-grow flex items-center justify-center pt-32 pb-20 px-6">
                <Card className="w-full max-w-md p-0 border-0 shadow-2xl shadow-gray-200/50 bg-white rounded-[3rem] overflow-hidden">
                    <div className="p-8 lg:p-12">
                        <div className="text-center mb-10">
                            <div className="w-16 h-16 bg-soft-cream rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                                <Sparkles size={32} className="text-terracotta" />
                            </div>
                            <h2 className="text-3xl font-black text-deep-green mb-2">Join Allipro</h2>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Support Rural Artisans</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <User size={12} className="text-terracotta" /> Full Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-soft-cream border-0 rounded-2xl h-14 px-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all placeholder:text-gray-300"
                                    placeholder="Enter your name"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Mail size={12} className="text-terracotta" /> Email Address
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-soft-cream border-0 rounded-2xl h-14 px-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all placeholder:text-gray-300"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Lock size={12} className="text-terracotta" /> Password
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-soft-cream border-0 rounded-2xl h-14 px-6 text-gray-700 font-bold focus:ring-2 focus:ring-terracotta/20 outline-none transition-all placeholder:text-gray-300"
                                    placeholder="min. 6 characters"
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-14 text-sm font-black shadow-xl shadow-terracotta/10"
                                loading={isLoading}
                                icon={UserPlus}
                            >
                                Create Account
                            </Button>
                        </form>

                        <div className="mt-10 text-center border-t border-gray-100 pt-8">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
                                Already have an account? <br />
                                <Link to="/customer/login" className="text-terracotta hover:underline inline-flex items-center gap-1 mt-2">
                                    Sign in instead <ArrowRight size={12} />
                                </Link>
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Register;
