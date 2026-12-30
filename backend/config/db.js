import dns from 'dns';
import mongoose from 'mongoose';

// Atlas (mongodb+srv) addresses need a DNS lookup that fails with this PC's
// default resolver in Node (querySrv ECONNREFUSED), so use public DNS.
dns.setServers(['1.1.1.1', '8.8.8.8']);

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1);
    }
}

export default connectDB;