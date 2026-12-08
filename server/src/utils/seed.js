// Tạo dữ liệu mẫu: npm run seed   (XÓA toàn bộ dữ liệu cũ trong database)
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Course from '../models/Course.js';
import Material from '../models/Material.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';

const PASSWORD = '123456';
const days = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

await connectDB(process.env.MONGO_URI);

await Promise.all(
  [User, Category, Course, Material, Enrollment, Assignment, Submission].map((m) => m.deleteMany({}))
);

const mkUser = (name, email, role, extra = {}) => User.create({ name, email, password: PASSWORD, role, ...extra });

const admin = await mkUser('Quản trị viên', 'admin@classroom.com', 'admin');
const t1 = await mkUser('Nguyễn Văn An', 'teacher1@classroom.com', 'teacher');
const t2 = await mkUser('Trần Thị Bình', 'teacher2@classroom.com', 'teacher');
const s1 = await mkUser('Lê Minh Châu', 'student1@classroom.com', 'student');
const s2 = await mkUser('Phạm Quốc Dũng', 'student2@classroom.com', 'student');
const s3 = await mkUser('Hoàng Gia Hân', 'student3@classroom.com', 'student');
await mkUser('Võ Thành Khoa', 'student4@classroom.com', 'student', { isLocked: true });

const [web, db, ai] = await Category.create([
  { name: 'Lập trình Web', description: 'Frontend, Backend, Fullstack' },
  { name: 'Cơ sở dữ liệu', description: 'SQL, NoSQL, thiết kế dữ liệu' },
  { name: 'Trí tuệ nhân tạo', description: 'Machine Learning, Deep Learning' },
]);
await Category.create({ name: 'Kỹ năng mềm', description: 'Thuyết trình, làm việc nhóm' });

const mern = await Course.create({
  title: 'Lập trình MERN Stack cơ bản',
  description: 'Xây dựng ứng dụng web hoàn chỉnh với MongoDB, Express, React và Node.js.',
  category: web._id,
  teacher: t1._id,
});
const react = await Course.create({
  title: 'ReactJS nâng cao',
  description: 'Hooks, Context, tối ưu hiệu năng và quản lý state trong ứng dụng lớn.',
  category: web._id,
  teacher: t1._id,
});
const mongo = await Course.create({
  title: 'MongoDB cho người mới bắt đầu',
  description: 'Thiết kế schema, truy vấn, index và aggregation pipeline.',
  category: db._id,
  teacher: t2._id,
});
await Course.create({
  title: 'Nhập môn Machine Learning',
  description: 'Hồi quy, phân loại và đánh giá mô hình với Python.',
  category: ai._id,
  teacher: t2._id,
  status: 'closed',
});

const reading = (course, title, content, order) => ({ course, title, type: 'reading', content, order });
const video = (course, title, url, order) => ({ course, title, type: 'video', url, order });

const mernMaterials = await Material.create([
  reading(mern._id, 'Bài 1: Tổng quan MERN Stack',
    'MERN gồm 4 thành phần:\n- MongoDB: cơ sở dữ liệu NoSQL lưu dạng document.\n- Express.js: framework web cho Node.js.\n- React: thư viện xây dựng giao diện.\n- Node.js: môi trường chạy JavaScript phía server.', 1),
  video(mern._id, 'Bài 2: Cài đặt môi trường Node.js', 'https://www.youtube.com/watch?v=TlB_eWDSMt4', 2),
  reading(mern._id, 'Bài 3: RESTful API với Express',
    'REST dùng các phương thức HTTP:\n- GET: lấy dữ liệu\n- POST: tạo mới\n- PUT/PATCH: cập nhật\n- DELETE: xóa\n\nMỗi tài nguyên có một URL riêng, ví dụ /api/courses/:id.', 3),
  video(mern._id, 'Bài 4: React Hooks cơ bản', 'https://www.youtube.com/watch?v=O6P86uwfdR0', 4),
]);
await Material.create([
  reading(react._id, 'Bài 1: useEffect và vòng đời component', 'useEffect chạy sau khi render. Mảng phụ thuộc quyết định khi nào effect chạy lại.', 1),
  reading(react._id, 'Bài 2: React Context', 'Context giúp chia sẻ state cho nhiều component mà không cần truyền props qua từng tầng.', 2),
]);
await Material.create([
  reading(mongo._id, 'Bài 1: Document và Collection', 'MongoDB lưu dữ liệu dạng BSON document, nhóm thành collection.', 1),
  video(mongo._id, 'Bài 2: CRUD trong MongoDB', 'https://www.youtube.com/watch?v=ofme2o29ngU', 2),
]);

const [a1, a2] = await Assignment.create([
  { course: mern._id, title: 'Bài tập 1: Thiết kế REST API', description: 'Thiết kế danh sách endpoint cho ứng dụng quản lý thư viện. Nộp file PDF hoặc trả lời trực tiếp.', dueDate: days(7), maxScore: 10 },
  { course: mern._id, title: 'Bài tập 2: Trang đăng nhập React', description: 'Xây dựng form đăng nhập có kiểm tra dữ liệu, nộp link GitHub.', dueDate: days(14), maxScore: 10 },
]);
const a3 = await Assignment.create({ course: mongo._id, title: 'Bài tập: Thiết kế schema', description: 'Thiết kế schema cho hệ thống bán hàng.', dueDate: days(5), maxScore: 10 });

await Enrollment.create([
  { student: s1._id, course: mern._id, completedMaterials: mernMaterials.slice(0, 3).map((m) => m._id) },
  { student: s2._id, course: mern._id, completedMaterials: [mernMaterials[0]._id] },
  { student: s3._id, course: mern._id },
  { student: s1._id, course: mongo._id },
  { student: s2._id, course: react._id },
]);

await Submission.create([
  { assignment: a1._id, student: s1._id, text: 'GET /books, POST /books, GET /books/:id, PUT /books/:id, DELETE /books/:id', score: 9, feedback: 'Tốt, cần thêm phân trang.', gradedAt: new Date() },
  { assignment: a1._id, student: s2._id, text: 'GET /api/books và POST /api/books' },
  { assignment: a2._id, student: s1._id, text: 'https://github.com/example/login-form' },
  { assignment: a3._id, student: s1._id, text: 'Collections: products, orders, customers...' },
]);

console.log('\nĐã tạo dữ liệu mẫu. Tài khoản (mật khẩu: 123456):');
console.log('  Admin   : admin@classroom.com');
console.log('  Teacher : teacher1@classroom.com, teacher2@classroom.com');
console.log('  Student : student1@classroom.com, student2@classroom.com, student3@classroom.com');
console.log(`  (student4@classroom.com đang bị khóa; admin: ${admin.email})`);

await mongoose.disconnect();
