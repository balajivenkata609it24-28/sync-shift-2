import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const PrivacyPolicy = () => {
    return (
        <div className="bg-soft-cream min-h-screen flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-3xl mx-auto px-6 bg-white p-10 rounded-3xl shadow-sm border border-gray-100">
                    <h1 className="text-4xl font-black text-deep-green mb-8">Privacy Policy</h1>

                    <div className="space-y-6 text-gray-600 leading-relaxed font-medium">
                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">1. Collection of Information</h2>
                            <p>
                                Grammora respects your privacy. We collect information you provide directly to us when you create an account, make a purchase, or communicate with us. This includes your name, email, shipping address, and payment details. We also collect data from artisans to verify their identity and products.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">2. Use of Information</h2>
                            <p>
                                We use the information we collect to process transactions, connect buyers with sellers, improve our rural marketplace platform, and send you important updates about your orders or our community initiatives.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">3. Sharing of Information</h2>
                            <p>
                                We do not sell your personal information. We share your shipping details with our logistics partners and the specific artisans fulfilling your order to ensure timely delivery of your handcrafted goods.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-bold text-terracotta mb-4">4. Security</h2>
                            <p>
                                We employ industry-standard security measures to protect your personal information and payment details during transmission and storage.
                            </p>
                        </section>

                        <p className="text-sm text-gray-500 mt-10 italic">
                            Last Updated: October 2024
                        </p>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default PrivacyPolicy;
