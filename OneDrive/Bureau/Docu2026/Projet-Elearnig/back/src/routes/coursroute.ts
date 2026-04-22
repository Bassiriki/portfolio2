import { Router } from "express";
import { CoursController } from "../controllers/courscontrollers";
import { verifyToken } from "../middleware/auth";
import { memoryUpload } from "../middleware/uploadMiddleware";

const router = Router();

// Apply authentication middleware to all routes
router.post("/", verifyToken, memoryUpload.any(), CoursController.create);
router.get("/", verifyToken, CoursController.getAll);
router.get("/:id", verifyToken, CoursController.getById);
router.put("/:id", verifyToken, memoryUpload.any(), CoursController.update);
router.delete("/:id", verifyToken, CoursController.delete);
router.put("/:id/archive", verifyToken, CoursController.archive);
router.put("/:id/unarchive", verifyToken, CoursController.unarchive);

export default router;
