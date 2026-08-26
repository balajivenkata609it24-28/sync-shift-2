import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-100 pt-20 pb-10">
            <div className="max-w-screen-xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="space-y-6">
                        <Link to="/" className="text-3xl font-black text-terracotta">
                            SyncShift<span className="text-olive-green">.</span>
                        </Link>
                        <p className="text-gray-500 font-medium leading-relaxed">
                            Intelligent AI-powered staff scheduling and workforce optimization platform. Smart roster generation, shift swap management, and conflict-free scheduling.
                        </p>
                        <div className="flex gap-4">
                            {[Facebook, Twitter, Instagram].map((Icon, i) => (
                                <a key={i} href="#" className="w-10 h-10 rounded-full bg-soft-cream flex items-center justify-center text-gray-400 hover:bg-terracotta hover:text-white transition-all">
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-bold text-deep-green mb-6">Platform</h4>
                        <ul className="space-y-4">
                            {[
                                { name: 'AI Staff Scheduler', path: '/scheduler' },
                                { name: 'Dashboard', path: '/dashboard' },
                                { name: 'AI Assistant', path: '/seller/assistant' },
                                { name: 'About SyncShift', path: '/about' }
                            ].map((item) => (
                                <li key={item.name}>
                                    <Link to={item.path} className="text-gray-500 hover:text-terracotta transition-colors font-medium">{item.name}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Customer Service / Support */}
                    <div>
                        <h4 className="text-lg font-bold text-deep-green mb-6">Support & Legal</h4>
                        <ul className="space-y-4">
                            {[
                                { name: 'Privacy Policy', path: '/privacy' },
                                { name: 'Terms of Service', path: '/terms' },
                                { name: 'Shipping Info', path: '/shipping' },
                                { name: 'Returns & Refund', path: '/returns' }
                            ].map((item) => (
                                <li key={item.name}>
                                    <Link to={item.path} className="text-gray-500 hover:text-terracotta transition-colors font-medium">{item.name}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-lg font-bold text-deep-green mb-6">Contact Us</h4>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <MapPin size={20} className="text-terracotta shrink-0 mt-1" />
                                <span className="text-gray-500 font-medium">SyncShift HQ, Tech City, India</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Phone size={20} className="text-terracotta shrink-0" />
                                <span className="text-gray-500 font-medium">+91 98765 43210</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <Mail size={20} className="text-terracotta shrink-0" />
                                <span className="text-gray-500 font-medium">support@syncshift.ai</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="pt-10 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-sm text-gray-400 font-medium">
                        © {new Date().getFullYear()} SyncShift. AI Staff Scheduler. All Rights Reserved.
                    </p>
                    <div className="flex items-center gap-1 text-sm text-gray-400 font-medium">
                        Made with <Heart size={14} className="fill-red-400 text-red-400" /> for modern workforces
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
