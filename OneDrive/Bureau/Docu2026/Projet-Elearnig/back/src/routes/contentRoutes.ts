import { Router } from "express";
import { ContentController } from "../controllers/contentController";

const router = Router();

// Content routes
router.post("/cours/:coursId/contents", ContentController.createContent);
router.get("/cours/:coursId/contents", ContentController.getContentsByCourse);
router.get("/contents/:contentId", ContentController.getContentById);
router.put("/contents/:contentId", ContentController.updateContent);
router.delete("/contents/:contentId", ContentController.deleteContent);
router.put("/cours/:coursId/contents/reorder", ContentController.reorderContents);

export default router;
