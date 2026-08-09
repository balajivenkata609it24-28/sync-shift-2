import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

const AboutUs = () => {
    return (
        <div className="bg-soft-cream min-h-screen flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-screen-xl mx-auto px-6">
                    <div className="text-center max-w-3xl mx-auto mb-16 animate-in slide-in-from-bottom-8 duration-700">
                        <h1 className="text-4xl md:text-6xl font-black text-deep-green mb-6">
                            Empowering <span className="text-terracotta">Rural</span> Artisans
                        </h1>
                        <p className="text-lg text-gray-600 leading-relaxed font-medium">
                            Grammora was born from a simple idea: to bridge the gap between traditional craftsmanship in remote Indian villages and global markets. We believe in fair trade, sustainable practices, and preserving heritage.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
                        <div className="aspect-[4/3] bg-gray-200 rounded-3xl overflow-hidden shadow-xl">
                            {/* Placeholder for an artisan image */}
                            <div className="w-full h-full bg-olive-green/20 flex items-center justify-center">
                                <span className="text-olive-green font-bold text-xl">Artisan Community</span>
                            </div>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-deep-green mb-6">Our Mission</h2>
                            <p className="text-gray-600 mb-6 leading-relaxed">
                                We are on a mission to empower 1 million rural artisans by 2030. By eliminating unfair middlemen, we ensure that the creators of these beautiful, handcrafted goods receive the majority of the profits.
                            </p>
                            <p className="text-gray-600 leading-relaxed">
                                Every product you purchase on Grammora tells a story of dedication, passed down through generations. From handwoven textiles to organic forest honey, we bring you the authentic taste and feel of rural India.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-gray-100">
                        <h2 className="text-3xl font-bold text-deep-green mb-10">Why Choose Grammora?</h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { title: '100% Authentic', desc: 'Direct from the artisan\'s workshop to your doorstep.' },
                                { title: 'Fair Trade', desc: 'Ethical pricing that supports rural economies.' },
                                { title: 'Sustainable Quality', desc: 'Eco-friendly materials and traditional techniques.' }
                            ].map((feature, i) => (
                                <div key={i}>
                                    <h3 className="text-xl font-bold text-terracotta mb-3">{feature.title}</h3>
                                    <p className="text-gray-500">{feature.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default AboutUs;
