import { Role } from "@prisma/client";
import { NextFunction, Request, Response } from "express";

/**
 * Middleware pour vérifier que l'utilisateur est un SUPERADMIN
 */
export const requireSuperAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const user = (req as any).user;

    if (!user) {
        return res.status(401).json({
            error: "Non authentifié",
        });
    }

    if (user.role !== Role.SUPERADMIN) {
        return res.status(403).json({
            error: "Accès refusé. Seul le SuperAdmin peut effectuer cette action.",
        });
    }

    next();
};

/**
 * Middleware pour vérifier que l'utilisateur est un ADMIN
 */
export const requireAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const user = (req as any).user;

    if (!user) {
        return res.status(401).json({
            error: "Non authentifié",
        });
    }

    if (user.role !== Role.ADMIN && user.role !== Role.SUPERADMIN) {
        return res.status(403).json({
            error: "Accès refusé. Seuls les administrateurs peuvent effectuer cette action.",
        });
    }

    next();
};

/**
 * Middleware pour vérifier que l'utilisateur est un GESTIONNAIRE ou supérieur
 */
export const requireGestionnaire = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const user = (req as any).user;

    if (!user) {
        return res.status(401).json({
            error: "Non authentifié",
        });
    }

    if (
        user.role !== Role.GESTIONNAIRE &&
        user.role !== Role.ADMIN &&
        user.role !== Role.SUPERADMIN
    ) {
        return res.status(403).json({
            error: "Accès refusé. Seuls les gestionnaires peuvent effectuer cette action.",
        });
    }

    next();
};

/**
 * Middleware pour vérifier que l'utilisateur appartient à la même organisation
 * (sauf pour SUPERADMIN qui a accès à tout)
 */
export const requireSameOrganization = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const user = (req as any).user;
    const targetOrganizationId = req.params.organizationId || req.body.organizationId;

    if (!user) {
        return res.status(401).json({
            error: "Non authentifié",
        });
    }

    // SUPERADMIN a accès à toutes les organisations
    if (user.role === Role.SUPERADMIN) {
        return next();
    }

    // Vérifier que l'utilisateur appartient à la même organisation
    if (user.organizationId !== targetOrganizationId) {
        return res.status(403).json({
            error: "Accès refusé. Vous ne pouvez accéder qu'aux ressources de votre organisation.",
        });
    }

    next();
};
