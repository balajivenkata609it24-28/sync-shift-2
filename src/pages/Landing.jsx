import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { ShoppingBag, TrendingUp, Users, ArrowRight, Heart, Star, ShieldCheck, Sparkles, Clock, LayoutDashboard } from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

// Cinematic Video Imports
import artisanHeroVid from '../assets/videos/artisan-hero.mp4';
import userHeroVid from '../assets/videos/user-hero.mp4';

const Landing = () => {
    const categories = [
        { name: 'Organic Honey', items: '150+ Products', icon: '🍯', color: 'bg-amber-50' },
        { name: 'Handmade Pottery', items: '80+ Products', icon: '🏺', color: 'bg-stone-100' },
        { name: 'Tribal Textiles', items: '200+ Products', icon: '🧣', color: 'bg-rose-50' },
        { name: 'Forest Spices', items: '120+ Products', icon: '🌶️', color: 'bg-emerald-50' },
    ];

    return (
        <div className="bg-soft-cream min-h-screen flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow">
                {/* Hero Section - Modern Gradient & Typography */}
                <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 overflow-hidden">
                        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-terracotta/10 blur-[120px] rounded-full animate-pulse"></div>
                        <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-olive-green/5 blur-[100px] rounded-full"></div>
                    </div>

                    <div className="max-w-screen-xl mx-auto px-6">
                        <div className="flex flex-col lg:flex-row items-center gap-16">
                            <div className="flex-1 text-center lg:text-left">
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100/80 border border-orange-200 shadow-sm mb-6 animate-in slide-in-from-top-4 duration-500">
                                    <span className="flex h-2 w-2 rounded-full bg-terracotta animate-ping"></span>
                                    <span className="text-xs font-bold text-terracotta uppercase tracking-widest">Next-Gen AI Workforce Management</span>
                                </div>
                                <h1 className="text-5xl md:text-7xl lg:text-7xl font-black text-deep-green leading-tight mb-8">
                                    Smart AI <span className="text-terracotta relative inline-block">Staff Scheduler <span className="absolute bottom-2 left-0 w-full h-3 bg-terracotta/10 -z-10 rounded-full"></span></span> & Shift Roster.
                                </h1>
                                <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl leading-relaxed font-medium">
                                    Eliminate scheduling conflicts, optimize employee shift coverage, and generate balanced rosters automatically using SyncShift's AI engine.
                                </p>
                                <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                                    <Link to="/scheduler">
                                        <Button size="lg" className="px-10 h-16 text-lg bg-gradient-to-r from-orange-600 to-terracotta shadow-xl shadow-orange-500/20" icon={Sparkles}>
                                            Launch AI Staff Scheduler
                                        </Button>
                                    </Link>
                                    <Link to="/dashboard">
                                        <Button variant="outline" size="lg" className="px-10 h-16 text-lg bg-white/80 border-gray-200 text-gray-700 hover:border-terracotta" icon={LayoutDashboard}>
                                            Explore Dashboard
                                        </Button>
                                    </Link>
                                </div>

                                <div className="mt-12 flex items-center justify-center lg:justify-start gap-8 opacity-90 transition-all duration-500">
                                    <div className="flex items-center gap-2"><Star size={20} className="fill-amber-400 text-amber-400" /><span className="font-bold text-gray-700">4.9/5 Rating</span></div>
                                    <div className="flex items-center gap-2"><ShieldCheck size={20} className="text-emerald-600" /><span className="font-bold text-gray-700">Zero Conflict Guarantee</span></div>
                                </div>
                            </div>

                            {/* Abstract Hero Image Representation */}
                            <div className="flex-1 w-full max-w-lg lg:max-w-none relative animate-in zoom-in-95 duration-700">
                                <div className="relative z-10 grid grid-cols-2 gap-4" id="hero-v-1.2">
                                    <div className="w-full aspect-[4/5] rounded-[2rem] shadow-2xl border-4 border-white overflow-hidden transform -rotate-3 hover:rotate-0 transition-transform duration-500 bg-gray-100">
                                        <video
                                            autoPlay
                                            loop
                                            muted
                                            playsInline
                                            className="w-full h-full object-cover"
                                        >
                                            <source src={artisanHeroVid} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>
                                    </div>
                                    <div className="w-full aspect-[4/5] rounded-[2rem] shadow-2xl border-4 border-white overflow-hidden mt-8 transform rotate-3 hover:rotate-0 transition-transform duration-500 bg-gray-100">
                                        <video
                                            autoPlay
                                            loop
                                            muted
                                            playsInline
                                            className="w-full h-full object-cover"
                                        >
                                            <source src={userHeroVid} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>
                                    </div>
                                </div>
                                {/* Floating Badges */}
                                <div className="absolute -top-6 -right-6 bg-white p-4 rounded-2xl shadow-xl border border-gray-100 animate-bounce delay-700">
                                    <div className="text-terracotta font-black text-xl">100%</div>
                                    <div className="text-[10px] uppercase font-bold text-gray-400">Organic</div>
                                </div>
                                <div className="absolute -bottom-6 -left-6 bg-deep-green text-white p-4 rounded-2xl shadow-xl rotate-12">
                                    <Heart className="fill-red-500 text-red-500 w-8 h-8" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Categories - Grid Style */}
                <section className="py-24 bg-white/30 backdrop-blur-sm">
                    <div className="max-w-screen-xl mx-auto px-6">
                        <div className="flex justify-between items-end mb-12">
                            <div>
                                <h2 className="text-xs font-black text-terracotta uppercase tracking-[0.3em] mb-3">Explore Collections</h2>
                                <h3 className="text-4xl font-bold text-deep-green">Curated Categories</h3>
                            </div>
                            <Button variant="ghost" icon={ArrowRight} className="text-gray-500">View All</Button>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                            {categories.map((cat) => (
                                <Card key={cat.name} className={`${cat.color} group cursor-pointer hover:scale-[1.03] transition-all border-0 shadow-lg shadow-gray-200/50`}>
                                    <div className="text-5xl mb-6 transform group-hover:scale-110 transition-transform">{cat.icon}</div>
                                    <h4 className="text-xl font-bold text-gray-900 mb-1">{cat.name}</h4>
                                    <p className="text-sm font-medium text-gray-500">{cat.items}</p>
                                </Card>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Features - Iconic Style */}
                <section className="py-32 bg-white">
                    <div className="max-w-screen-xl mx-auto px-6">
                        <div className="text-center max-w-3xl mx-auto mb-20">
                            <h2 className="text-4xl md:text-5xl font-black text-deep-green mb-6 leading-tight">Empowering Rural India Through Commerce</h2>
                            <p className="text-gray-500 font-medium text-lg">We bridge the gap between traditional craftsmanship and modern convenience.</p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-12">
                            {[
                                {
                                    title: 'Direct From Makers',
                                    desc: 'Eliminating middlemen to ensure fair pricing and maximum profit for artisans.',
                                    icon: <ShoppingBag className="w-8 h-8" />,
                                    color: 'text-terracotta',
                                    bg: 'bg-terracotta/10'
                                },
                                {
                                    title: 'Sustainable Growth',
                                    desc: 'Every purchase supports rural development and keeps traditional arts alive.',
                                    icon: <Users className="w-8 h-8" />,
                                    color: 'text-olive-green',
                                    bg: 'bg-olive-green/10'
                                },
                                {
                                    title: 'AI Assisted Quality',
                                    desc: 'Smart pricing and automated quality checks ensure you get the best value.',
                                    icon: <TrendingUp className="w-8 h-8" />,
                                    color: 'text-blue-600',
                                    bg: 'bg-blue-600/10'
                                }
                            ].map((feature, i) => (
                                <div key={i} className="group p-8 rounded-[2rem] border border-gray-50 hover:border-terracotta/20 hover:bg-soft-cream/30 transition-all duration-300">
                                    <div className={`w-16 h-16 ${feature.bg} ${feature.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform`}>
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                                    <p className="text-gray-600 leading-relaxed font-medium">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default Landing;
