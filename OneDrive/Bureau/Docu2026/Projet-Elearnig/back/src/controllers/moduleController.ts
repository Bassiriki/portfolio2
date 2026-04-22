import { Request, Response } from "express";
import { ModuleService } from "../service/moduleService";

export class ModuleController {
    /**
     * Create a new module for a course
     * POST /api/courses/:coursId/modules
     */
    static async createModule(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const { titre, description, order } = req.body;

            const module = await ModuleService.createModule(coursId, {
                titre,
                description,
                order,
            });

            res.status(201).json(module);
        } catch (error: any) {
            console.error("Error creating module:", error);
            res.status(500).json({ message: "Error creating module", error: error.message });
        }
    }

    /**
     * Get all modules for a course
     * GET /api/courses/:coursId/modules
     */
    static async getModulesByCourse(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const modules = await ModuleService.getModulesByCourse(coursId);
            res.json(modules);
        } catch (error: any) {
            console.error("Error fetching modules:", error);
            res.status(500).json({ message: "Error fetching modules", error: error.message });
        }
    }

    /**
     * Get a single module by ID
     * GET /api/modules/:moduleId
     */
    static async getModuleById(req: Request, res: Response) {
        try {
            const { moduleId } = req.params;
            const module = await ModuleService.getModuleById(moduleId);

            if (!module) {
                return res.status(404).json({ message: "Module not found" });
            }

            res.json(module);
        } catch (error: any) {
            console.error("Error fetching module:", error);
            res.status(500).json({ message: "Error fetching module", error: error.message });
        }
    }

    /**
     * Update a module
     * PUT /api/modules/:moduleId
     */
    static async updateModule(req: Request, res: Response) {
        try {
            const { moduleId } = req.params;
            const { titre, description, order } = req.body;

            const module = await ModuleService.updateModule(moduleId, {
                titre,
                description,
                order,
            });

            res.json(module);
        } catch (error: any) {
            console.error("Error updating module:", error);
            res.status(500).json({ message: "Error updating module", error: error.message });
        }
    }

    /**
     * Delete a module
     * DELETE /api/modules/:moduleId
     */
    static async deleteModule(req: Request, res: Response) {
        try {
            const { moduleId } = req.params;
            await ModuleService.deleteModule(moduleId);
            res.json({ message: "Module deleted successfully" });
        } catch (error: any) {
            console.error("Error deleting module:", error);
            res.status(500).json({ message: "Error deleting module", error: error.message });
        }
    }

    /**
     * Reorder modules for a course
     * PUT /api/courses/:coursId/modules/reorder
     */
    static async reorderModules(req: Request, res: Response) {
        try {
            const { coursId } = req.params;
            const { moduleIds } = req.body; // Array of module IDs in new order

            if (!Array.isArray(moduleIds)) {
                return res.status(400).json({ message: "moduleIds must be an array" });
            }

            const modules = await ModuleService.reorderModules(coursId, moduleIds);
            res.json(modules);
        } catch (error: any) {
            console.error("Error reordering modules:", error);
            res.status(500).json({ message: "Error reordering modules", error: error.message });
        }
    }
}
