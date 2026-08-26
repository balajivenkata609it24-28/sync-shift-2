import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const TermsOfService = () => {
    return (
        <div className="bg-soft-cream min-h-screen flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-3xl mx-auto px-6 bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                    <h1 className="text-4xl font-black text-deep-green mb-8">Terms of Service</h1>

                    <div className="space-y-6 text-gray-600 leading-relaxed font-medium">
                        <p>
                            Welcome to SyncShift. By accessing or using our AI Staff Scheduler and workforce management platform, you agree to be bound by these Terms of Service.
                        </p>

                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">1. Account Responsibilities</h2>
                            <p>
                                You must be 18 years or older to create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">2. Artisan & Product Authenticity</h2>
                            <p>
                                We strive to verify that all products are authentic, handcrafted, or organic items sourced directly from rural communities. Sellers found violating these authenticity guidelines will be removed from the platform. Because items are handmade, slight variations in color, size, and texture may occur and are not considered defects.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">3. Purchases & Payments</h2>
                            <p>
                                By placing an order, you agree to pay the listed price, shipping fees, and applicable taxes. Grammora acts as a facilitator for payments between buyers and rural artisans.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">4. Platform Rules</h2>
                            <p>
                                Users agree not to misuse the platform, attempt to bypass our payment systems to transact with artisans directly off-platform, or engage in any fraudulent activities.
                            </p>
                        </section>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default TermsOfService;
