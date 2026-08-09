import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/alli-pro';

async function checkDatabase() {
    try {
        console.log("Connecting to MongoDB at:", MONGODB_URI);
        await mongoose.connect(MONGODB_URI);
        console.log("Connected successfully!\n");

        const Product = mongoose.model('Product', new mongoose.Schema({}, { strict: false }));
        const Seller = mongoose.model('Seller', new mongoose.Schema({}, { strict: false }));
        const Order = mongoose.model('Order', new mongoose.Schema({}, { strict: false }));

        const sellers = await Seller.find({});
        const products = await Product.find({});
        const orders = await Order.find({});

        console.log("==========================================================================");
        console.log("                       REGISTERED SELLERS (" + sellers.length + ")                     ");
        console.log("==========================================================================");
        if (sellers.length === 0) {
            console.log("No sellers found.");
        } else {
            console.table(sellers.map(s => ({
                ID: s._id.toString(),
                Name: s.name || 'N/A',
                Email: s.email || 'N/A',
                Phone: s.phone || 'N/A',
                Verified: s.isVerified ? 'Yes' : 'No'
            })));
        }

        console.log("\n==========================================================================");
        console.log("                         ADDED PRODUCTS (" + products.length + ")                       ");
        console.log("==========================================================================");
        if (products.length === 0) {
            console.log("No products found.");
        } else {
            console.table(products.map(p => ({
                ID: p._id.toString(),
                Name: p.name || 'N/A',
                Category: p.category || 'N/A',
                Price: 'Rs. ' + p.price,
                Stock: p.stock,
                Seller: p.sellerName || 'Rural Artisan'
            })));
        }

        console.log("\n==========================================================================");
        console.log("                             ORDERS (" + orders.length + ")                           ");
        console.log("==========================================================================");
        if (orders.length === 0) {
            console.log("No orders found.");
        } else {
            console.table(orders.map(o => ({
                ID: o._id.toString(),
                Customer: o.customerName || 'N/A',
                Total: 'Rs. ' + o.total,
                Status: o.status || 'Pending',
                Items: o.items ? o.items.length : 0
            })));
        }

        console.log("\n==========================================================================\n");
    } catch (err) {
        console.error("Error inspecting database:", err);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

checkDatabase();
