import fs from "fs";
import multer from "multer";
import path from "path";

// Ensure upload directories exist
const uploadDir = path.join(process.cwd(), "uploads/videos");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

// Memory storage for MinIO
const memoryStorage = multer.memoryStorage();

const fileFilter = (req: any, file: any, cb: any) => {
    const allowedMimetypes = [
        "video/",
        "image/",
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // xlsx
        "application/vnd.ms-excel" // xls
    ];

    if (allowedMimetypes.some(type => file.mimetype.startsWith(type))) {
        cb(null, true);
    } else {
        cb(new Error("Type de fichier non supporté !"), false);
    }
};

export const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 1024 * 1024 * 500 } // 500MB limit
});

export const memoryUpload = multer({
    storage: memoryStorage,
    fileFilter: fileFilter,
    limits: { fileSize: 1024 * 1024 * 500 } // 500MB limit
});

