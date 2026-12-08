import mongoose from 'mongoose';

// Thông tin file đã tải lên (dùng chung cho Material và Submission)
const fileSchema = new mongoose.Schema(
  {
    filename: String,
    originalName: String,
    url: String,
    size: Number,
    mimetype: String,
  },
  { _id: false }
);

export default fileSchema;
