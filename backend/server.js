import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

// Route imports
import productRoutes from './routes/products.js';
import orderRoutes from './routes/orders.js';
import sellerRoutes from './routes/sellers.js';

dotenv.config();
if (!process.env.MONGODB_URI) {
    dotenv.config({ path: '../.env' });
}

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Routes Setup
app.use('/api/products', productRoutes);
app.use('/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/orders', orderRoutes);
app.use('/api/sellers', sellerRoutes);
app.use('/sellers', sellerRoutes);

// Health Check Endpoint
app.get('/api', (req, res) => {
    res.send('Alli-Pro API is running...');
});

app.get('/', (req, res) => {
    res.send('Alli-Pro API is running...');
});

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

export default app;
