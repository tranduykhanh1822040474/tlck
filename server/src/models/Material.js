import mongoose from 'mongoose';
import fileSchema from './fileSchema.js';

export const MATERIAL_TYPES = ['pdf', 'video', 'reading'];

const materialSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: [true, 'Vui lòng nhập tiêu đề tài liệu'], trim: true, maxlength: 200 },
    type: { type: String, enum: MATERIAL_TYPES, required: true },
    url: { type: String, trim: true }, // link video
    content: { type: String }, // nội dung bài đọc
    file: { type: fileSchema, default: undefined }, // file PDF / tài liệu
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Material', materialSchema);
