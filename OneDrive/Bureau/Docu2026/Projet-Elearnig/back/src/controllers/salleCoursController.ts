import { Request, Response } from 'express';
import { SalleCoursService } from '../service/salleCoursService';

export const assignCours = async (req: Request, res: Response) => {
    try {
        const { salleId } = req.params;
        const { coursId } = req.body;

        const result = await SalleCoursService.assignCoursToSalle(salleId, coursId);
        res.status(201).json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
};

export const assignMultipleCours = async (req: Request, res: Response) => {
    try {
        const { salleId } = req.params;
        const { coursIds } = req.body;

        if (!Array.isArray(coursIds) || coursIds.length === 0) {
            return res.status(400).json({ error: "coursIds doit être un tableau non vide" });
        }

        const result = await SalleCoursService.assignMultipleCours(salleId, coursIds);
        res.status(201).json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
};

export const removeCours = async (req: Request, res: Response) => {
    try {
        const { salleId, coursId } = req.params;
        await SalleCoursService.removeCoursFromSalle(salleId, coursId);
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getSalleCours = async (req: Request, res: Response) => {
    try {
        const { salleId } = req.params;
        const cours = await SalleCoursService.getCoursBySalle(salleId);
        res.json(cours);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getCoursSalles = async (req: Request, res: Response) => {
    try {
        const { coursId } = req.params;
        const salles = await SalleCoursService.getSallesByCours(coursId);
        res.json(salles);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
