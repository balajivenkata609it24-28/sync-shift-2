import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const LOCAL_URI = 'mongodb://127.0.0.1:27017/alli-pro';
const ATLAS_URI = process.env.MONGODB_URI;

async function migrateData() {
    if (!ATLAS_URI || ATLAS_URI.includes('<YOUR_PASSWORD>') || ATLAS_URI.includes('<db_password>')) {
        console.error("❌ ERROR: Please replace <YOUR_PASSWORD> in backend/.env with your actual MongoDB Atlas database password before running this script.");
        process.exit(1);
    }

    console.log("🚀 Starting Data Migration to MongoDB Atlas...");
    console.log("Source (Local):", LOCAL_URI);
    console.log("Target (Atlas):", ATLAS_URI.replace(/:([^@]+)@/, ':****@'));

    let localConn, atlasConn;

    try {
        localConn = await mongoose.createConnection(LOCAL_URI).asPromise();
        console.log("✅ Connected to Local MongoDB!");

        atlasConn = await mongoose.createConnection(ATLAS_URI).asPromise();
        console.log("✅ Connected to MongoDB Atlas Cluster!");

        const schema = new mongoose.Schema({}, { strict: false });

        const LocalProduct = localConn.model('Product', schema);
        const LocalSeller = localConn.model('Seller', schema);
        const LocalOrder = localConn.model('Order', schema);

        const AtlasProduct = atlasConn.model('Product', schema);
        const AtlasSeller = atlasConn.model('Seller', schema);
        const AtlasOrder = atlasConn.model('Order', schema);

        const sellers = await LocalSeller.find({}).lean();
        const products = await LocalProduct.find({}).lean();
        const orders = await LocalOrder.find({}).lean();

        console.log(`\nFound ${sellers.length} sellers, ${products.length} products, ${orders.length} orders locally.`);

        if (sellers.length > 0) {
            await AtlasSeller.deleteMany({});
            await AtlasSeller.insertMany(sellers);
            console.log(`✅ Migrated ${sellers.length} Sellers to Atlas!`);
        }

        if (products.length > 0) {
            await AtlasProduct.deleteMany({});
            await AtlasProduct.insertMany(products);
            console.log(`✅ Migrated ${products.length} Products to Atlas!`);
        }

        if (orders.length > 0) {
            await AtlasOrder.deleteMany({});
            await AtlasOrder.insertMany(orders);
            console.log(`✅ Migrated ${orders.length} Orders to Atlas!`);
        }

        console.log("\n🎉 MIGRATION COMPLETED SUCCESSFULLY! Your cloud database is ready for deployment.");
    } catch (err) {
        console.error("\n❌ Migration Failed:", err.message);
    } finally {
        if (localConn) await localConn.close();
        if (atlasConn) await atlasConn.close();
        process.exit(0);
    }
}

migrateData();
