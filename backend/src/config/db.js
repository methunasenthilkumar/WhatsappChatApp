const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined');
  }

  try {
    await mongoose.connect(uri, {
      autoIndex: true,
      // MongoDB Atlas connection options
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    // eslint-disable-next-line no-console
    console.log('✅ MongoDB Atlas connected successfully');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ MongoDB Atlas connection error:', error.message);
    throw error;
  }

  mongoose.connection.on('error', (err) => {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    // eslint-disable-next-line no-console
    console.warn('MongoDB disconnected. Attempting to reconnect...');
  });
}

module.exports = { connectDB };


