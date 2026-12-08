import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import AppError from '../utils/AppError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_EXT = [
  '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx',
  '.txt', '.md', '.zip', '.rar', '.png', '.jpg', '.jpeg',
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // Tên file tiếng Việt: multer có thể đọc header theo latin1
    if (!/[^\u0000-ÿ]/.test(file.originalname)) {
      file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
    }
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return cb(new AppError(`Định dạng file ${ext || '(không rõ)'} không được hỗ trợ`, 400));
    }
    cb(null, true);
  },
});

export const uploadSingle = upload.single('file');

// Chuyển thông tin file của multer thành object lưu vào DB
export function fileInfo(file) {
  if (!file) return undefined;
  return {
    filename: file.filename,
    originalName: file.originalname,
    url: `/uploads/${file.filename}`,
    size: file.size,
    mimetype: file.mimetype,
  };
}

export function removeFile(file) {
  if (!file?.filename) return;
  fs.unlink(path.join(UPLOAD_DIR, file.filename), () => {});
}
