import { Request, Response } from 'express';
import { SalleService } from '../service/salleService';

export const createSalle = async (req: Request, res: Response) => {
    try {
        const { nom, capacite, organizationId } = req.body;
        const authUser = (req as any).user;

        if (!authUser || authUser.role === "PARTICIPANT") {
            return res.status(403).json({ message: "Accès refusé. Rôle insuffisant." });
        }

        let finalOrganizationId = organizationId;

        // Si l'utilisateur est un ADMIN, forcer l'organizationId à son propre ID
        if (authUser && (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE")) {
            if (!authUser.organizationId) {
                return res.status(403).json({ message: "Vous devez appartenir à une organisation pour créer une salle." });
            }
            finalOrganizationId = authUser.organizationId;
        }

        const salle = await SalleService.createSalle({ nom, capacite, organizationId: finalOrganizationId });
        res.status(201).json(salle);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const updateSalle = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { nom, capacite } = req.body;
        const authUser = (req as any).user;

        if (!authUser || authUser.role === "PARTICIPANT") {
            return res.status(403).json({ message: "Accès refusé." });
        }

        // Vérification de permission (optionnelle si gérée en amont ou dans le service)
        // Mais bon d'ajouter une couche ici pour être sûr
        if (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") {
            const existingSalle = await SalleService.getSalleById(id);
            if (existingSalle && existingSalle.organizationId !== authUser.organizationId) {
                return res.status(403).json({ message: "Vous ne pouvez modifier que les salles de votre organisation" });
            }
        }

        const salle = await SalleService.updateSalle(id, { nom, capacite });
        res.json(salle);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteSalle = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const authUser = (req as any).user;

        if (!authUser || authUser.role === "PARTICIPANT") {
            return res.status(403).json({ message: "Accès refusé." });
        }

        if (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") {
            const existingSalle = await SalleService.getSalleById(id);
            if (existingSalle && existingSalle.organizationId !== authUser.organizationId) {
                return res.status(403).json({ message: "Vous ne pouvez supprimer que les salles de votre organisation" });
            }
        }

        await SalleService.deleteSalle(id);
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getSalleById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const authUser = (req as any).user;
        const salle = await SalleService.getSalleById(id);

        if (!salle) {
            return res.status(404).json({ error: "Salle non trouvée" });
        }

        if (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") {
            if (salle.organizationId !== authUser.organizationId) {
                return res.status(403).json({ message: "Accès interdit à cette salle" });
            }
        }

        res.json(salle);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getSallesByOrganization = async (req: Request, res: Response) => {
    try {
        const { organizationId } = req.params;
        const authUser = (req as any).user;

        // Un admin ne peut voir que son organisation
        if ((authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") && authUser.organizationId !== organizationId) {
            return res.status(403).json({ message: "Accès refusé" });
        }

        const salles = await SalleService.getSallesByOrganization(organizationId);
        res.json(salles);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};

export const getAllSalles = async (req: Request, res: Response) => {
    try {
        const authUser = (req as any).user;
        let salles;

        if (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") {
            if (!authUser.organizationId) {
                return res.json([]); // Pas d'org, pas de salles
            }
            salles = await SalleService.getSallesByOrganization(authUser.organizationId);
        } else if (authUser.role === "SUPERADMIN") {
            // SUPERADMIN voit tout
            salles = await SalleService.getAllSalles();
        } else {
            // Les participants ne devraient pas voir toutes les salles
            return res.status(403).json({ message: "Accès refusé" });
        }
        res.json(salles);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
};
