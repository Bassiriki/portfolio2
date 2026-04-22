import { Role } from "@prisma/client";
import bcrypt from "bcrypt";
import { Request, Response } from "express";
import organizationService from "../service/organizationService";

export class OrganizationController {

    async createOrganization(req: Request, res: Response) {
        try {
            const { name, description, email, telephone, adresse, logo } = req.body;

            if (!name || !email) {
                return res.status(400).json({
                    error: "Le nom et l'email sont requis",
                });
            }

            const organization = await organizationService.createOrganization({
                name,
                description,
                email,
                telephone,
                adresse,
                logo,
            });

            res.status(201).json({
                message: "Organisation créée avec succès",
                organization,
            });
        } catch (error: any) {
            console.error("Erreur lors de la création de l'organisation:", error);
            res.status(500).json({
                error: error.message || "Erreur lors de la création de l'organisation",
            });
        }
    }

    async getAllOrganizations(req: Request, res: Response) {
        try {
            const includeInactive = req.query.includeInactive === "true";
            const organizations = await organizationService.getAllOrganizations(
                includeInactive
            );

            res.status(200).json({
                organizations,
                count: organizations.length,
            });
        } catch (error: any) {
            console.error("Erreur lors de la récupération des organisations:", error);
            res.status(500).json({
                error:
                    error.message || "Erreur lors de la récupération des organisations",
            });
        }
    }

    /**
     * Récupérer toutes les organisations avec leurs utilisateurs
     * GET /api/organizations/with-users
     * Accessible uniquement par SUPERADMIN
     */
    async getAllOrganizationsWithUsers(req: Request, res: Response) {
        try {
            const organizations = await organizationService.getAllOrganizationsWithUsers();

            res.status(200).json({
                organizations,
                count: organizations.length,
            });
        } catch (error: any) {
            console.error("Erreur lors de la récupération des organisations avec utilisateurs:", error);
            res.status(500).json({
                error:
                    error.message || "Erreur lors de la récupération des organisations",
            });
        }
    }

    async getOrganizationById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const organization = await organizationService.getOrganizationById(id);

            res.status(200).json({
                organization,
            });
        } catch (error: any) {
            console.error("Erreur lors de la récupération de l'organisation:", error);
            res.status(404).json({
                error: error.message || "Organisation non trouvée",
            });
        }
    }

    async updateOrganization(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { name, description, email, telephone, adresse, logo, isActive } =
                req.body;

            const organization = await organizationService.updateOrganization(id, {
                name,
                description,
                email,
                telephone,
                adresse,
                logo,
                isActive,
            });

            res.status(200).json({
                message: "Organisation mise à jour avec succès",
                organization,
            });
        } catch (error: any) {
            console.error("Erreur lors de la mise à jour de l'organisation:", error);
            res.status(500).json({
                error:
                    error.message || "Erreur lors de la mise à jour de l'organisation",
            });
        }
    }

    /**
     * Désactiver une organisation
     * PATCH /api/organizations/:id/deactivate
     */
    async deactivateOrganization(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const organization = await organizationService.deactivateOrganization(id);

            res.status(200).json({
                message: "Organisation désactivée avec succès",
                organization,
            });
        } catch (error: any) {
            console.error("Erreur lors de la désactivation de l'organisation:", error);
            res.status(500).json({
                error:
                    error.message ||
                    "Erreur lors de la désactivation de l'organisation",
            });
        }
    }

    /**
     * Activer une organisation
     * PATCH /api/organizations/:id/activate
     */
    async activateOrganization(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const organization = await organizationService.activateOrganization(id);

            res.status(200).json({
                message: "Organisation activée avec succès",
                organization,
            });
        } catch (error: any) {
            console.error("Erreur   d'activation de l'organisation :", error);
            res.status(500).json({
                error: error.message || "erreur d'activation de l'organisation",
            });
        }
    }

    /**
     * Supprimer une organisation
     * DELETE /api/organizations/:id
     */
    async deleteOrganization(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await organizationService.deleteOrganization(id);

            res.status(200).json({
                message: "Organisation supprimée avec succès",
            });
        } catch (error: any) {
            console.error("Erreur lors de la suppression de l'organisation:", error);
            res.status(500).json({
                error: error.message || "Erreur lors de la suppression de l'organisation",
            });
        }
    }

    /**
     * Ajouter un utilisateur (admin/gestionnaire) à une organisation
     * POST /api/organizations/:id/users
     */
    async addUserToOrganization(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const {
                username,
                lastname,
                firstname,
                telephone,
                adresse,
                email,
                password,
                role,
            } = req.body;

            // Validation
            if (
                !username ||
                !lastname ||
                !firstname ||
                !email ||
                !password ||
                !role
            ) {
                return res.status(400).json({
                    error: "Tous les champs sont requis",
                });
            }

            // Vérifier que le rôle est valide
            if (!Object.values(Role).includes(role)) {
                return res.status(400).json({
                    error: "Rôle invalide",
                });
            }

            // Hasher le mot de passe
            const hashedPassword = await bcrypt.hash(password, 10);

            const user = await organizationService.addUserToOrganization(id, {
                username,
                lastname,
                firstname,
                telephone,
                adresse,
                email,
                password: hashedPassword,
                role,
            });
            
            // Ne pas renvoyer le mot de passe
            const { password: _, ...userWithoutPassword } = user;

            res.status(201).json({
                message: "Utilisateur ajouté à l'organisation avec succès",
                user: userWithoutPassword,
            });
        } catch (error: any) {
            console.error(
                "Erreur lors de l'ajout de l'utilisateur à l'organisation:",
                error
            );
            res.status(500).json({
                error:
                    error.message ||
                    "Erreur lors de l'ajout de l'utilisateur à l'organisation",
            });
        }
    }


    async getOrganizationStats(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const stats = await organizationService.getOrganizationStats(id);

            res.status(200).json({
                stats,
            });
        } catch (error: any) {
            console.error(
                "Erreur lors de la récupération des statistiques:",
                error
            );
            res.status(500).json({
                error:
                    error.message ||
                    "Erreur lors de la récupération des statistiques",
            });
        }
    }
}

export default new OrganizationController();
