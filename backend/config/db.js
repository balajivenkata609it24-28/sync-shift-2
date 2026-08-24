import mongoose from 'mongoose';

let isConnected = false;

const connectDB = async () => {
    if (isConnected || mongoose.connection.readyState >= 1) {
        return;
    }
    if (!process.env.MONGODB_URI) {
        console.warn('MONGODB_URI is not set in environment variables. Running in local fallback mode.');
        return;
    }
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 5000 // 5 seconds timeout
        });
        isConnected = !!conn.connections[0].readyState;
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Warning: ${error.message}`);
        console.log(`Server will run in hybrid fallback mode for API requests.`);
    }
};

export default connectDB;
