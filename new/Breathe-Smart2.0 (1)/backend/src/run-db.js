const { MongoMemoryServer } = require('mongodb-memory-server');
const fs = require('fs');
const path = require('path');

// Ensure a data directory exists for persistence (optional, but good for "real" feel)
const dataPath = path.join(__dirname, '..', 'data', 'db');
if (!fs.existsSync(dataPath)) {
    fs.mkdirSync(dataPath, { recursive: true });
}

(async () => {
    console.log('Starting Portable MongoDB instance...');

    // Create an instance that persists to disk (optional) or just memory
    // For "Make MongoDB Work", simple memory server on standard port is best
    try {
        const mongod = await MongoMemoryServer.create({
            instance: {
                port: 27017, // Force standard port
                // dbPath: dataPath, // Uncomment to persist, but permissions might be tricky
            }
        });

        const uri = mongod.getUri();
        console.log(`\n✅ MongoDB Started successfully!`);
        console.log(`📝 Connection URI: ${uri}`);
        console.log(`👉 You can now run 'npm start' in a separate terminal.`);
        console.log(`\n(Press Ctrl+C to stop the database)`);

        // Keep process alive
        process.on('SIGINT', async () => {
            console.log('\nStopping MongoDB...');
            await mongod.stop();
            process.exit(0);
        });

    } catch (error) {
        console.error('Failed to start MongoDB:', error.message);
        if (error.message.includes('EADDRINUSE')) {
            console.log('Looks like something is already running on port 27017. Maybe MongoDB is working?');
        }
    }
})();
