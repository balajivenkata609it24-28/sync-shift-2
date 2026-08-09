import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';

const router = express.Router();

// GET all orders, with filtering by customerId or sellerId
router.get('/', async (req, res) => {
    try {
        const { customerId, sellerId } = req.query;
        let query = {};
        
        if (customerId) {
            query.customerId = customerId;
        }
        
        if (sellerId) {
            // Check if any item in the order is sold by this seller
            query['items.sellerId'] = sellerId;
        }

        const orders = await Order.find(query).sort({ createdAt: -1 });
        const formattedOrders = orders.map(order => {
            const obj = order.toObject();
            obj.id = obj._id.toString();
            return obj;
        });
        res.json(formattedOrders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET single order by id
router.get('/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        const obj = order.toObject();
        obj.id = obj._id.toString();
        res.json(obj);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST create new order (and decrement product stock)
router.post('/', async (req, res) => {
    try {
        const { customerId, customerName, shippingAddress, phone, items, total, status, date, paymentMethod, paymentStatus, transactionId } = req.body;
        
        const newOrder = new Order({
            customerId,
            customerName,
            shippingAddress,
            phone,
            items,
            total,
            status: status || 'Pending',
            paymentMethod: paymentMethod || 'Cash on Delivery',
            paymentStatus: paymentStatus || 'Pending',
            transactionId: transactionId || null,
            date: date || new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
        });

        // Decrement stock for each item in the order
        const stockUpdates = items.map(async (item) => {
            await Product.findByIdAndUpdate(
                item.id,
                { $inc: { stock: -item.quantity } }
            );
        });
        await Promise.all(stockUpdates);

        const savedOrder = await newOrder.save();
        const obj = savedOrder.toObject();
        obj.id = obj._id.toString();
        res.status(201).json(obj);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update order status/details
router.put('/:id', async (req, res) => {
    try {
        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedOrder) {
            return res.status(404).json({ message: 'Order not found' });
        }
        const obj = updatedOrder.toObject();
        obj.id = obj._id.toString();
        res.json(obj);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

export default router;
