import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

// GET all products or filter by sellerId
router.get('/', async (req, res) => {
    try {
        const { sellerId } = req.query;
        let query = {};
        if (sellerId) {
            query = { $or: [{ sellerId: sellerId }, { sellerId: 'anonymous_seller' }] };
        }
        const products = await Product.find(query).sort({ createdAt: -1 });
        // Format docs to map _id to id for React frontend compatibility
        const formattedProducts = products.map(product => {
            const obj = product.toObject();
            obj.id = obj._id.toString();
            return obj;
        });
        res.json(formattedProducts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET single product by id
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        const obj = product.toObject();
        obj.id = obj._id.toString();
        res.json(obj);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST create new product
router.post('/', async (req, res) => {
    try {
        const { name, description, category, price, stock, image, sellerId, sellerName } = req.body;
        const newProduct = new Product({
            name,
            description,
            category,
            price,
            stock,
            image,
            sellerId,
            sellerName
        });
        const savedProduct = await newProduct.save();
        const obj = savedProduct.toObject();
        obj.id = obj._id.toString();
        res.status(201).json(obj);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update product
router.put('/:id', async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        const obj = updatedProduct.toObject();
        obj.id = obj._id.toString();
        res.json(obj);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE product
router.delete('/:id', async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);
        if (!deletedProduct) {
            return res.status(404).json({ message: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
