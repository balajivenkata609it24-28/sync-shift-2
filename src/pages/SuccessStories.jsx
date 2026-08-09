import React from 'react';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Card from '../components/ui/Card';

const SuccessStories = () => {
    const stories = [
        {
            name: 'Rani Devi',
            craft: 'Handwoven Textiles',
            location: 'Varanasi, UP',
            story: 'Before Grammora, I struggled to find buyers for my silk sarees outside my local market. Now, my creations are shipped internationally, and I\'ve been able to send my daughters to a good school.',
            color: 'bg-rose-50'
        },
        {
            name: 'Kishan Kumar',
            craft: 'Organic Honey Farming',
            location: 'Sundarbans, WB',
            story: 'Grammora helped us set fair prices for our wild forest honey. We bypassed the middle-men who used to take 70% of our profits. Today, our cooperative of 50 farmers is thriving.',
            color: 'bg-amber-50'
        },
        {
            name: 'The Bhil Tribe Cooperative',
            craft: 'Traditional Pottery',
            location: 'Madhya Pradesh',
            story: 'Our traditional clay art was dying. This platform allowed us to reach art lovers across India. We now have enough demand to train the next generation in our ancestral craft.',
            color: 'bg-stone-100'
        }
    ];

    return (
        <div className="bg-soft-cream min-h-screen flex flex-col selection:bg-terracotta selection:text-white">
            <Header />

            <main className="flex-grow pt-32 pb-20">
                <div className="max-w-screen-xl mx-auto px-6">
                    <div className="text-center max-w-3xl mx-auto mb-16">
                        <h1 className="text-4xl md:text-6xl font-black text-deep-green mb-6">
                            Stories of <span className="text-terracotta">Impact</span>
                        </h1>
                        <p className="text-lg text-gray-600 leading-relaxed font-medium">
                            Real changes in real lives. See how fair trade and direct market access are transforming rural communities across India.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {stories.map((story, index) => (
                            <Card key={index} className={`p-8 ${story.color} border-0 shadow-sm hover:shadow-md transition-shadow`}>
                                <div className="mb-6">
                                    <h3 className="text-2xl font-bold text-deep-green">{story.name}</h3>
                                    <p className="text-terracotta font-medium text-sm mt-1">{story.craft} • {story.location}</p>
                                </div>
                                <p className="text-gray-600 italic leading-relaxed">
                                    "{story.story}"
                                </p>
                            </Card>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default SuccessStories;
