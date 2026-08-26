import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const Returns = () => {
    return (
        <div className="bg-soft-cream min-h-screen flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-4xl mx-auto px-6">
                    <div className="bg-white p-10 rounded-3xl shadow-sm border border-gray-100 mb-12">
                        <h1 className="text-4xl font-black text-deep-green mb-6">Returns & Exchanges</h1>
                        <p className="text-lg text-gray-600 font-medium mb-8">
                            Because each item is handcrafted by artisans, true uniformity is impossible to achieve—and that’s what makes your product unique. However, we want you to be completely satisfied with your purchase.
                        </p>

                        <div className="space-y-8">
                            <div>
                                <h3 className="text-2xl font-bold text-terracotta mb-3">7-Day Return Window</h3>
                                <p className="text-gray-600 leading-relaxed font-medium">
                                    You have 7 days from the date of delivery to request a return or exchange for eligible items. The item must be unused, in its original packaging, and in the same condition that you received it.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-2xl font-bold text-terracotta mb-3">Damaged Items</h3>
                                <p className="text-gray-600 leading-relaxed font-medium">
                                    If your order arrives damaged (especially fragile items like pottery or glass), please contact us within 48 hours of delivery with photos of the item and packaging. We will arrange a replacement or full refund immediately.
                                </p>
                            </div>

                            <div>
                                <h3 className="text-2xl font-bold text-terracotta mb-3">Non-Returnable Items</h3>
                                <ul className="list-disc pl-5 space-y-2 text-gray-600 font-medium">
                                    <li>Perishable goods (e.g., organic honey, spices, pickles)</li>
                                    <li>Custom-made or personalized crafted items</li>
                                    <li>Intimate items (e.g., certain textiles or innerwear) for hygiene reasons</li>
                                </ul>
                            </div>

                            <div className="bg-olive-green/10 p-6 rounded-2xl border border-olive-green/20">
                                <h3 className="text-xl font-bold text-deep-green mb-2">How to Initiate a Return</h3>
                                <p className="text-gray-700 font-medium">
                                    Log in to your Customer Dashboard, navigate to "Orders", and select "Request Return" next to the eligible item. Alternatively, you can email our support team at <span className="text-terracotta font-bold">support@syncshift.ai</span>.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Returns;
