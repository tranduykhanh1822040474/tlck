# 🎓 Online Classroom – Hệ thống Lớp học Trực tuyến (MERN Stack)

Nền tảng học tập trực tuyến: **giảng viên** tạo khóa học, đăng tài liệu (PDF, video, bài đọc) và bài tập; **sinh viên** ghi danh, học theo tiến trình, nộp bài và xem điểm; **quản trị viên** quản lý người dùng, khóa học và danh mục.

**Công nghệ:** MongoDB · Express.js 5 · React 19 · Node.js · Mongoose · JWT · Multer · React Router · React Context · Tailwind CSS 4 · Vite

## Tính năng

| Vai trò | Chức năng |
|---|---|
| Tất cả | Đăng ký / đăng nhập bằng JWT, phân quyền theo vai trò |
| Giảng viên | CRUD khóa học; thêm/sửa/xóa tài liệu (upload PDF, link video, bài đọc); tạo bài tập; xem danh sách sinh viên + tiến trình; chấm điểm và nhận xét |
| Sinh viên | Xem và tìm lớp đang mở, ghi danh / hủy ghi danh; học bài, tải tài liệu, đánh dấu hoàn thành (tiến trình %); nộp bài (text hoặc file), nộp lại khi chưa chấm; xem điểm |
| Admin | Thống kê tổng quan; khóa / mở khóa tài khoản; quản lý toàn bộ khóa học; CRUD danh mục |

## Ảnh chụp màn hình

| Sinh viên – nội dung khóa học | Giảng viên – chấm bài |
|---|---|
| ![](docs/screenshots/04-sv-noi-dung-khoa-hoc.png) | ![](docs/screenshots/15-gv-cham-bai.png) |
| **Giảng viên – tiến trình sinh viên** | **Admin – quản lý người dùng** |
| ![](docs/screenshots/14-gv-sinh-vien-tien-trinh.png) | ![](docs/screenshots/17-admin-nguoi-dung.png) |

Xem thêm trong thư mục [docs/screenshots](docs/screenshots).

## Cấu trúc thư mục

```
online-classroom/
├── server/                 # Backend – Node.js + Express (RESTful API)
│   ├── src/
│   │   ├── config/         # Kết nối MongoDB
│   │   ├── models/         # Mongoose schema: User, Category, Course, Material,
│   │   │                   #   Enrollment, Assignment, Submission
│   │   ├── controllers/    # Xử lý nghiệp vụ
│   │   ├── routes/         # Định nghĩa endpoint
│   │   ├── middleware/     # auth (JWT, phân quyền), upload (multer), error handler
│   │   ├── utils/          # AppError, kiểm tra quyền, seed dữ liệu mẫu
│   │   ├── app.js
│   │   └── server.js
│   └── .env.example
└── client/                 # Frontend – React + Vite + Tailwind
    └── src/
        ├── api/            # axios instance (tự gắn token)
        ├── context/        # AuthContext, ToastContext (quản lý state tập trung)
        ├── components/     # Layout, Modal, CourseCard, form...
        └── pages/          # student/, teacher/, admin/, Login, Register...
```

## Cài đặt và chạy

**Yêu cầu:** Node.js ≥ 20, MongoDB (chạy local ở `mongodb://127.0.0.1:27017` hoặc MongoDB Atlas).

```bash
# 1. Cài thư viện
cd server && npm install
cd ../client && npm install

# 2. Tạo file môi trường cho server
cd ../server
cp .env.example .env        # Windows: copy .env.example .env
# Sửa MONGO_URI và JWT_SECRET trong .env nếu cần

# 3. (Tùy chọn) Tạo dữ liệu mẫu – XÓA dữ liệu cũ
npm run seed

# 4. Chạy backend (cổng 5000)
npm run dev                 # hoặc: npm start

# 5. Mở terminal khác, chạy frontend (cổng 5173)
cd client
npm run dev
```

Mở trình duyệt: **http://localhost:5173**

### Tài khoản mẫu (sau khi chạy `npm run seed`, mật khẩu `123456`)

| Vai trò | Email |
|---|---|
| Admin | admin@classroom.com |
| Giảng viên | teacher1@classroom.com, teacher2@classroom.com |
| Sinh viên | student1@classroom.com, student2@classroom.com, student3@classroom.com |
| (Bị khóa) | student4@classroom.com |

## Biến môi trường (`server/.env`)

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `PORT` | Cổng API | `5000` |
| `MONGO_URI` | Chuỗi kết nối MongoDB | `mongodb://127.0.0.1:27017/online_classroom` |
| `JWT_SECRET` | Khóa ký JWT | *(bắt buộc)* |
| `JWT_EXPIRES_IN` | Thời hạn token | `7d` |
| `CLIENT_URL` | Origin frontend cho CORS | `http://localhost:5173` |

## API chính

Tất cả endpoint (trừ đăng ký/đăng nhập và xem danh mục) cần header `Authorization: Bearer <token>`.

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Đăng ký (student/teacher) |
| POST | `/api/auth/login` | Public | Đăng nhập, trả về JWT |
| GET | `/api/auth/me` | Đã đăng nhập | Thông tin tài khoản hiện tại |
| GET | `/api/users` | Admin | Danh sách người dùng (`?q=&role=&status=`) |
| GET | `/api/users/stats` | Admin | Thống kê hệ thống |
| PATCH | `/api/users/:id/lock` | Admin | Khóa / mở khóa tài khoản |
| GET | `/api/categories` | Public | Danh sách danh mục |
| POST/PUT/DELETE | `/api/categories[/:id]` | Admin | Quản lý danh mục |
| GET | `/api/courses` | Đã đăng nhập | Lớp học đang mở (`?q=&category=`) |
| GET | `/api/courses/mine` | Teacher | Khóa học của tôi |
| GET | `/api/courses/admin/all` | Admin | Toàn bộ khóa học |
| GET | `/api/courses/:id` | Đã đăng nhập | Chi tiết khóa học |
| POST | `/api/courses` | Teacher | Tạo khóa học |
| PUT/DELETE | `/api/courses/:id` | Teacher (chủ) / Admin | Sửa / xóa khóa học |
| POST/DELETE | `/api/courses/:id/enroll` | Student | Ghi danh / hủy ghi danh |
| GET | `/api/courses/:id/students` | Teacher (chủ) / Admin | Sinh viên + tiến trình |
| GET | `/api/courses/:id/materials` | Đã ghi danh / chủ / Admin | Danh sách tài liệu |
| POST | `/api/courses/:id/materials` | Teacher (chủ) | Thêm tài liệu (multipart, field `file`) |
| PUT/DELETE | `/api/materials/:id` | Teacher (chủ) | Sửa / xóa tài liệu |
| POST | `/api/materials/:id/complete` | Student | Đánh dấu đã học |
| GET | `/api/enrollments/me` | Student | Lớp đã ghi danh + % tiến trình |
| GET/POST | `/api/courses/:id/assignments` | Xem: đã ghi danh · Tạo: Teacher | Bài tập của khóa học |
| GET/PUT/DELETE | `/api/assignments/:id` | Xem: đã ghi danh · Sửa/xóa: Teacher | Chi tiết bài tập |
| POST | `/api/assignments/:id/submissions` | Student | Nộp bài (text và/hoặc file) |
| GET | `/api/assignments/:id/submissions` | Teacher (chủ) / Admin | Danh sách bài nộp |
| PATCH | `/api/submissions/:id/grade` | Teacher (chủ) | Chấm điểm + nhận xét |
| GET | `/api/submissions/me` | Student | Điểm của tôi |

Lỗi trả về dạng `{ "success": false, "message": "..." }` với mã HTTP phù hợp (400, 401, 403, 404, 409, 500).
