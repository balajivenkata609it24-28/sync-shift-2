import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const router = express.Router();

// In-memory fallback storage if MongoDB is not connected
let inMemoryProducts = [
    {
        id: '1',
        name: 'Handwoven Cotton Saree',
        description: 'Traditional handwoven cotton saree with intricate borders, made by artisans in West Bengal.',
        price: 1500,
        category: 'Clothing',
        image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800',
        sellerId: 'anonymous_seller',
        sellerName: 'Lakshmi Weavers',
        stock: 10,
        status: 'active'
    },
    {
        id: '2',
        name: 'Terracotta Vase Set',
        description: 'Set of 3 hand-painted terracotta vases, perfect for home decor. Crafted in rural Rajasthan.',
        price: 850,
        category: 'Home Decor',
        image: 'https://images.unsplash.com/photo-1594917666244-c7952ab77cd7?auto=format&fit=crop&q=80&w=800',
        sellerId: 'anonymous_seller',
        sellerName: 'Mitti Kala Kendra',
        stock: 25,
        status: 'active'
    }
];

const isDbConnected = () => mongoose.connection.readyState === 1;

// GET all products or filter by sellerId
router.get('/', async (req, res) => {
    try {
        const { sellerId } = req.query;
        if (!isDbConnected()) {
            let list = inMemoryProducts;
            if (sellerId) {
                list = list.filter(p => p.sellerId === sellerId || p.sellerId === 'anonymous_seller');
            }
            return res.json(list);
        }
        let query = {};
        if (sellerId) {
            query = { $or: [{ sellerId: sellerId }, { sellerId: 'anonymous_seller' }] };
        }
        const products = await Product.find(query).sort({ createdAt: -1 });
        const formattedProducts = products.map(product => {
            const obj = product.toObject();
            obj.id = obj._id.toString();
            return obj;
        });
        res.json(formattedProducts);
    } catch (error) {
        console.warn('MongoDB query error, returning fallback products:', error.message);
        let list = inMemoryProducts;
        if (req.query.sellerId) {
            list = list.filter(p => p.sellerId === req.query.sellerId || p.sellerId === 'anonymous_seller');
        }
        res.json(list);
    }
});

// GET single product by id
router.get('/:id', async (req, res) => {
    try {
        if (!isDbConnected()) {
            const product = inMemoryProducts.find(p => p.id === req.params.id);
            if (!product) return res.status(404).json({ message: 'Product not found' });
            return res.json(product);
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }
        const obj = product.toObject();
        obj.id = obj._id.toString();
        res.json(obj);
    } catch (error) {
        const product = inMemoryProducts.find(p => p.id === req.params.id);
        if (product) return res.json(product);
        res.status(500).json({ message: error.message });
    }
});

// POST create new product
router.post('/', async (req, res) => {
    try {
        const { name, description, category, price, stock, image, sellerId, sellerName } = req.body;
        
        const newProductObj = {
            id: 'prod_' + Date.now(),
            name,
            description: description || 'Authentic artisan product.',
            category,
            price: Number(price),
            stock: Number(stock) || 1,
            image: image || 'https://images.unsplash.com/photo-1590736704728-f4730bb30770?q=80&w=800',
            sellerId: sellerId || 'anonymous_seller',
            sellerName: sellerName || 'Rural Artisan',
            status: 'active',
            createdAt: new Date().toISOString()
        };

        if (!isDbConnected()) {
            inMemoryProducts.unshift(newProductObj);
            console.log('Saved product to in-memory store:', newProductObj.name);
            return res.status(201).json(newProductObj);
        }

        const newProduct = new Product({
            name,
            description,
            category,
            price,
            stock,
            image,
            sellerId: sellerId || 'anonymous_seller',
            sellerName: sellerName || 'Rural Artisan'
        });
        const savedProduct = await newProduct.save();
        const obj = savedProduct.toObject();
        obj.id = obj._id.toString();
        inMemoryProducts.unshift(obj);
        res.status(201).json(obj);
    } catch (error) {
        console.warn('DB save error, using memory fallback:', error.message);
        const fallbackObj = {
            id: 'prod_' + Date.now(),
            ...req.body,
            status: 'active'
        };
        inMemoryProducts.unshift(fallbackObj);
        res.status(201).json(fallbackObj);
    }
});

// PUT update product
router.put('/:id', async (req, res) => {
    try {
        if (!isDbConnected()) {
            const index = inMemoryProducts.findIndex(p => p.id === req.params.id);
            if (index !== -1) {
                inMemoryProducts[index] = { ...inMemoryProducts[index], ...req.body };
                return res.json(inMemoryProducts[index]);
            }
            return res.status(404).json({ message: 'Product not found' });
        }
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
        const index = inMemoryProducts.findIndex(p => p.id === req.params.id);
        if (index !== -1) {
            inMemoryProducts[index] = { ...inMemoryProducts[index], ...req.body };
            return res.json(inMemoryProducts[index]);
        }
        res.status(400).json({ message: error.message });
    }
});

// DELETE product
router.delete('/:id', async (req, res) => {
    try {
        inMemoryProducts = inMemoryProducts.filter(p => p.id !== req.params.id);
        if (!isDbConnected()) {
            return res.json({ message: 'Product deleted successfully' });
        }
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.json({ message: 'Product deleted successfully (fallback)' });
    }
});

export default router;
