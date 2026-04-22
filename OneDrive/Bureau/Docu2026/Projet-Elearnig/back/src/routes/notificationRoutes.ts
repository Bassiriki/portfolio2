import { Router } from "express";
import * as notificationController from "../controllers/notificationController";
import { verifyToken } from "../middleware/auth";

const router = Router();

router.post("/", verifyToken, notificationController.createNotification);
router.get("/my", verifyToken, notificationController.getMyNotifications);
router.get("/", verifyToken, notificationController.getAllNotifications);
router.get("/:id", verifyToken, notificationController.getNotificationById);
router.put("/:id", verifyToken, notificationController.updateNotification);
router.delete("/:id", verifyToken, notificationController.deleteNotification);

export default router;
