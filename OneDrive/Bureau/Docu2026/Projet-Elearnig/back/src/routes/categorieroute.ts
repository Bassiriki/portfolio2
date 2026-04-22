import { Router } from "express";
import { CategorieController } from "../controllers/categoriecontrollers";
import { verifyToken } from "../middleware/auth";

const router = Router();

// Apply authentication middleware to all routes
router.get("/", verifyToken, CategorieController.getAll);
router.get("/:id", verifyToken, CategorieController.getById);
router.post("/", verifyToken, CategorieController.create);
router.put("/:id", verifyToken, CategorieController.update);
router.delete("/:id", verifyToken, CategorieController.delete);



export default router;
