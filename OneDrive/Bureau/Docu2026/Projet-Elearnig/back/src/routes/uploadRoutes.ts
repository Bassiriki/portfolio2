import { Router } from "express";
import { UploadController } from "../controllers/uploadController";
import { memoryUpload } from "../middleware/uploadMiddleware";

const router = Router();

// Route for video upload to MinIO
router.post("/video", memoryUpload.single("video"), UploadController.uploadVideo);

// General route for any file upload to MinIO (image, pdf, etc.)
router.post("/file", memoryUpload.single("file"), UploadController.uploadFile);

export default router;
