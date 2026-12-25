const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI;
        if (!uri) {
            console.warn('⚠️ MONGO_URI is missing in .env, running with fallback store');
            return false;
        }
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log('✅ Connected to MongoDB successfully');
        return true;
    } catch (err) {
        console.warn('⚠️ MongoDB connection error (using in-memory fallback store):', err.message);
        return false;
    }
};

module.exports = { connectDB };
