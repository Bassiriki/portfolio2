import { Router } from "express";
import multer from "multer";
import path from "path";
import * as joiController from "../controllers/joiController";
import { verifyToken } from "../middleware/auth";

const router = Router();

// Configure multer for image upload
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

router.post("/", verifyToken, upload.single("image"), joiController.createJOI);
router.put("/:id", verifyToken, upload.single("image"), joiController.updateJOI);
router.get("/", verifyToken, joiController.getAllJOI);
router.get("/:id", verifyToken, joiController.getJOIById);
router.delete("/:id", verifyToken, joiController.deleteJOI);

export default router;
