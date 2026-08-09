import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    category: {
        type: String
    },
    price: {
        type: Number,
        required: true
    },
    stock: {
        type: Number,
        required: true,
        default: 0
    },
    image: {
        type: String
    },
    sellerId: {
        type: String,
        required: true,
        index: true
    },
    sellerName: {
        type: String
    },
    status: {
        type: String,
        default: 'active'
    },
    dbSource: {
        type: String,
        default: 'seller'
    }
}, {
    timestamps: true
});

const Product = mongoose.model('Product', ProductSchema);
export default Product;
