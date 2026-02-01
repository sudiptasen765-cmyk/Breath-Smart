// Clear cache script - forces fresh API fetch
require('dotenv').config();
const mongoose = require('mongoose');

async function clearCache() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear all air quality logs to force fresh fetch
        const result = await mongoose.connection.db.collection('airqualitylogs').deleteMany({});
        console.log(`✅ Cleared ${result.deletedCount} cached entries`);

        await mongoose.connection.close();
        console.log('Cache cleared successfully! Restart the server to fetch fresh data.');
        process.exit(0);
    } catch (error) {
        console.error('Error clearing cache:', error);
        process.exit(1);
    }
}

clearCache();
