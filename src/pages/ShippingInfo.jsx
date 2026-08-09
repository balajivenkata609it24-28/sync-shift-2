import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import { Truck, Clock, ShieldCheck, MapPin } from 'lucide-react';

const ShippingInfo = () => {
    return (
        <div className="bg-soft-cream min-h-screen flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-4xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h1 className="text-4xl md:text-5xl font-black text-deep-green mb-6">
                            Shipping Information
                        </h1>
                        <p className="text-lg text-gray-600 font-medium">
                            How your handcrafted goods travel from rural villages to your doorstep.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8 mb-16">
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-50 flex gap-4">
                            <Clock className="w-8 h-8 text-terracotta shrink-0" />
                            <div>
                                <h3 className="text-xl font-bold text-deep-green mb-2">Processing Time</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">Most items are dispatched within 2-4 business days. Custom or made-to-order handcrafted items may take 1-2 weeks as artisans craft them specifically for you.</p>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-50 flex gap-4">
                            <Truck className="w-8 h-8 text-olive-green shrink-0" />
                            <div>
                                <h3 className="text-xl font-bold text-deep-green mb-2">Delivery Timelines</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">Standard domestic shipping takes 5-7 days depending on the remoteness of the source village and your destination.</p>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-50 flex gap-4">
                            <ShieldCheck className="w-8 h-8 text-blue-500 shrink-0" />
                            <div>
                                <h3 className="text-xl font-bold text-deep-green mb-2">Safe Packaging</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">We use eco-friendly, secure packaging to ensure delicate items like pottery and glass reach you intact.</p>
                            </div>
                        </div>
                        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-50 flex gap-4">
                            <MapPin className="w-8 h-8 text-amber-500 shrink-0" />
                            <div>
                                <h3 className="text-xl font-bold text-deep-green mb-2">Order Tracking</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">Once dispatched, you will receive a tracking link to follow your package's journey.</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-terracotta/5 p-8 rounded-3xl border border-terracotta/10">
                        <h3 className="text-2xl font-bold text-terracotta mb-4">Note on Logistics</h3>
                        <p className="text-gray-700 leading-relaxed font-medium">
                            Because many of our artisans operate from deep rural areas without immediate post office access, our ground team collects packages twice a week. We appreciate your patience as we bridge the gap between traditional craft and modern logistics.
                        </p>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default ShippingInfo;
