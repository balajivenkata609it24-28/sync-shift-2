import React from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import { ArrowRight, CheckCircle, TrendingUp, Users, Shield } from 'lucide-react';

const BecomeSeller = () => {
    return (
        <div className="min-h-screen bg-soft-cream font-sans">
            <Header />

            {/* Hero Section */}
            <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
                <div className="text-center">
                    <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                        <span className="block">Turn Your Skill into</span>
                        <span className="block text-terracotta">A Thriving Business</span>
                    </h1>
                    <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                        Join thousands of rural women entrepreneurs who are selling their handmade products to the world. We provide the tools, you provide the talent.
                    </p>
                    <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
                        <div className="rounded-md shadow">
                            <Link to="/seller/register" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-terracotta hover:bg-orange-600 md:py-4 md:text-lg">
                                Start Selling Today
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Feature Grid */}
            <div className="py-12 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:text-center">
                        <h2 className="text-base text-terracotta font-semibold tracking-wide uppercase">Why Join Us?</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            Empowering You Every Step of the Way
                        </p>
                    </div>

                    <div className="mt-10">
                        <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
                            {[
                                {
                                    name: 'AI Business Assistant',
                                    description: 'Get instant ideas for products, pricing help, and market trends analysis powered by AI.',
                                    icon: TrendingUp,
                                },
                                {
                                    name: 'Zero Commission for 1st Month',
                                    description: 'Keep 100% of what you earn for the first 30 days. We succeed when you succeed.',
                                    icon: CheckCircle,
                                },
                                {
                                    name: 'Direct Customer Access',
                                    description: 'Connect directly with buyers who appreciate authentic, handmade goods.',
                                    icon: Users,
                                },
                                {
                                    name: 'Secure Payments',
                                    description: 'Weekly payouts directly to your bank account. Safe, secure, and transparent.',
                                    icon: Shield,
                                },
                            ].map((feature) => (
                                <div key={feature.name} className="relative">
                                    <dt>
                                        <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-terracotta text-white">
                                            <feature.icon className="h-6 w-6" aria-hidden="true" />
                                        </div>
                                        <p className="ml-16 text-lg leading-6 font-medium text-gray-900">{feature.name}</p>
                                    </dt>
                                    <dd className="mt-2 ml-16 text-base text-gray-500">
                                        {feature.description}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </div>

            {/* Testimonial / Story */}
            <div className="bg-olive-green py-16 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto text-center">
                    <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                        "I started with just 5 sarees. Now I employ 10 women in my village."
                    </h2>
                    <p className="mt-4 text-xl text-indigo-100">
                        - Lakshmi Devi, Artisan from Madhubani
                    </p>
                </div>
            </div>

            {/* CTA */}
            <div className="bg-soft-cream py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-extrabold text-gray-900">Ready to start your journey?</h2>
                    <div className="mt-8 flex justify-center">
                        <Link to="/seller/register" className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-terracotta hover:bg-orange-600">
                            Create Seller Account <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BecomeSeller;
