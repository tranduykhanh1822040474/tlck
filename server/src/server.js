import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error('Thiếu biến môi trường JWT_SECRET. Hãy tạo file .env từ .env.example');
  process.exit(1);
}

await connectDB(process.env.MONGO_URI);

app.listen(PORT, () => {
  console.log(`API đang chạy tại http://localhost:${PORT}`);
});
