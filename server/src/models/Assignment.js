import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    title: { type: String, required: [true, 'Vui lòng nhập tiêu đề bài tập'], trim: true, maxlength: 200 },
    description: { type: String, default: '' },
    dueDate: { type: Date },
    maxScore: { type: Number, default: 10, min: [1, 'Điểm tối đa phải lớn hơn 0'] },
  },
  { timestamps: true }
);

export default mongoose.model('Assignment', assignmentSchema);
