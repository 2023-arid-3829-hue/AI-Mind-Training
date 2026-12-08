const mongoose = require('mongoose');

async function connectDB() {
  const connectionString = process.env.MONGODB_URI;

  if (!connectionString) {
    throw new Error('MONGODB_URI is missing from backend/.env');
  }

  const isExampleValue =
    connectionString.includes('not_configured') ||
    connectionString.includes('your_connection_string') ||
    connectionString.includes('<db_password>');

  if (isExampleValue) {
    throw new Error('MONGODB_URI still has the example placeholder value');
  }

  try {
    const connection = await mongoose.connect(connectionString, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`MongoDB connected: ${connection.connection.host}`);
  } catch (error) {
    // Never print the connection string because it contains database credentials.
    const safeMessage = error.message.replace(connectionString, '[redacted URI]');
    console.error('MongoDB connection failed:', error.name, safeMessage);
    throw error;
  }
}

module.exports = connectDB;
