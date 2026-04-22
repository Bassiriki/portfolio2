import { Router } from "express";
import { ModuleController } from "../controllers/moduleController";

const router = Router();

// Module routes
router.post("/courses/:coursId/modules", ModuleController.createModule);
router.get("/courses/:coursId/modules", ModuleController.getModulesByCourse);
router.get("/modules/:moduleId", ModuleController.getModuleById);
router.put("/modules/:moduleId", ModuleController.updateModule);
router.delete("/modules/:moduleId", ModuleController.deleteModule);
router.put("/courses/:coursId/modules/reorder", ModuleController.reorderModules);

export default router;
