import { Request, Response } from 'express';
import { SalleParticipantService } from '../service/salleParticipantService';

export const addParticipant = async (req: Request, res: Response) => {
    try {
        const { salleId } = req.params;
        const { userId } = req.body;
        // const assignedBy = req.user?.id; // À récupérer du middleware d'auth

        const result = await SalleParticipantService.addParticipantToSalle(salleId, userId);
        res.status(201).json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
};

export const addMultipleParticipants = async (req: Request, res: Response) => {
    try {
        const { salleId } = req.params;
        const { userIds } = req.body;

        if (!Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ error: "userIds doit être un tableau non vide" });
        }

        const result = await SalleParticipantService.addMultipleParticipants(salleId, userIds);
        res.status(201).json(result);
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
};

export const removeParticipant = async (req: Request, res: Response) => {
    try {
        const { salleId, userId } = req.params;
        await SalleParticipantService.removeParticipantFromSalle(salleId, userId);
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getParticipants = async (req: Request, res: Response) => {
    try {
        const { salleId } = req.params;
        const participants = await SalleParticipantService.getParticipantsBySalle(salleId);
        res.json(participants);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getUserSalles = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const salles = await SalleParticipantService.getSallesByParticipant(userId);
        res.json(salles);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
