import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;

const connectDB = async () => {
  try {
    // Use in-memory MongoDB for development if no MongoDB URI is provided or MongoDB is not available
    let mongoUri = process.env.MONGODB_URI;
    
    if (!mongoUri || mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost')) {
      try {
        // Try to connect to local MongoDB first
        await mongoose.connect(mongoUri || 'mongodb://127.0.0.1:27017/task-assignment-tool', {
          serverSelectionTimeoutMS: 2000 // Quick timeout
        });
        console.log('MongoDB Connected: Local MongoDB');
      } catch (localError) {
        console.log('Local MongoDB not available, using in-memory MongoDB for development...');
        
        // Start in-memory MongoDB
        mongod = await MongoMemoryServer.create();
        mongoUri = mongod.getUri();
        
        await mongoose.connect(mongoUri);
        console.log('MongoDB Connected: In-Memory MongoDB (Development)');
      }
    } else {
      // Use provided MongoDB URI (Atlas or other cloud service)
      await mongoose.connect(mongoUri);
      console.log('MongoDB Connected: Cloud MongoDB');
    }
  } catch (error) {
    console.error('Database connection error:', error.message);
    process.exit(1);
  }
};

// Cleanup function for graceful shutdown
export const closeDB = async () => {
  try {
    await mongoose.connection.close();
    if (mongod) {
      await mongod.stop();
    }
  } catch (error) {
    console.error('Error closing database:', error.message);
  }
};

export default connectDB;
