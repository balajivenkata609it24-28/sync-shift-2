import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    image: {
        type: String
    },
    sellerId: {
        type: String,
        required: true
    },
    dbSource: {
        type: String,
        default: 'seller'
    }
});

const OrderSchema = new mongoose.Schema({
    customerId: {
        type: String,
        required: true,
        index: true
    },
    customerName: {
        type: String,
        required: true
    },
    shippingAddress: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    items: [OrderItemSchema],
    total: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        default: 'Pending'
    },
    paymentMethod: {
        type: String,
        default: 'Cash on Delivery'
    },
    paymentStatus: {
        type: String,
        default: 'Pending'
    },
    transactionId: {
        type: String
    },
    date: {
        type: String
    }
}, {
    timestamps: true
});

const Order = mongoose.model('Order', OrderSchema);
export default Order;
