import React from 'react';
import { Star, MessageSquare, Package } from 'lucide-react';
import Card from '../../components/ui/Card';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';

const CustomerReviews = () => {
    // Placeholder for real data
    const reviews = [];

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 text-[10px] font-black text-terracotta uppercase tracking-[0.2em]">
                    <Star size={14} />
                    Feedback
                </div>
                <h1 className="text-4xl font-black text-deep-green">My <span className="text-terracotta">Reviews</span></h1>
            </div>

            {reviews.length > 0 ? (
                <div className="grid grid-cols-1 gap-6">
                    {/* Review items would go here */}
                </div>
            ) : (
                <div className="py-24 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-gray-200 text-center">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-8 text-gray-300">
                        <MessageSquare size={40} />
                    </div>
                    <h2 className="text-2xl font-black text-deep-green mb-4">No reviews yet</h2>
                    <p className="text-gray-500 font-medium mb-10 max-w-sm mx-auto">Your voice matters. Share your experience with the community by reviewing your recent purchases.</p>
                    <Link to="/customer/orders">
                        <Button size="lg" className="px-10">Review Recent Orders</Button>
                    </Link>
                </div>
            )}
        </div>
    );
};

export default CustomerReviews;
