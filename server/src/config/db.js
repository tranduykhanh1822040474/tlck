import mongoose from 'mongoose';

export default async function connectDB(uri) {
  if (!uri) {
    console.error('Thiếu biến môi trường MONGO_URI');
    process.exit(1);
  }
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB đã kết nối: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error('Không kết nối được MongoDB:', err.message);
    process.exit(1);
  }
}
