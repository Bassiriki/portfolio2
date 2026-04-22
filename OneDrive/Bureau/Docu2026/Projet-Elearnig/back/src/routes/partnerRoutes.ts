import { Router } from "express";
import multer from "multer";
import path from "path";
import { PartnerController } from "../controllers/PartnerController";
import { requireRole, verifyToken } from "../middleware/auth";

const router = Router();

// Configure multer for logo upload
// Configure multer for memory storage (for MinIO upload)
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (extname && mimetype) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed!"));
        }
    },
});

// Publicly list partners
router.get("/", PartnerController.getAll);

// Protected routes (SuperAdmin only)
router.post("/", verifyToken, requireRole("SUPERADMIN"), upload.single("logo"), PartnerController.create);
router.put("/:id", verifyToken, requireRole("SUPERADMIN"), upload.single("logo"), PartnerController.update);
router.delete("/:id", verifyToken, requireRole("SUPERADMIN"), PartnerController.delete);

export default router;
