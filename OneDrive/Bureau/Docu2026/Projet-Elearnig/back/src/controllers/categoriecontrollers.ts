// src/controllers/CategorieController.ts
import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import { CategorieService } from "../service/categorieServices";

const prisma = new PrismaClient();

export const CategorieController = {
  // ✅ Récupérer toutes les catégories
  getAll: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const organizationId = user?.organizationId;

      const categories = await CategorieService.getAll(organizationId);
      res.json(categories);
    } catch (err) {
      console.error("Erreur getAll catégories:", err);
      res
        .status(500)
        .json({ message: "Erreur lors de la récupération des catégories" });
    }
  },

  // ✅ Récupérer une catégorie par ID
  getById: async (req: Request, res: Response) => {
    try {
      const { id } = req.params; // ✅ id = string
      const categorie = await CategorieService.getById(id);
      if (!categorie)
        return res.status(404).json({ message: "Catégorie non trouvée" });
      res.json(categorie);
    } catch (err) {
      console.error("Erreur getById catégorie:", err);
      res.status(500).json({ message: "Erreur getById catégorie" });
    }
  },

  // ✅ Créer une catégorie
  create: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const organizationId = user?.organizationId;

      console.log("Creating category - User:", user);
      console.log("Creating category - OrganizationId:", organizationId);
      console.log("Creating category - Body:", req.body);

      const { nom, description } = req.body;
      const categorie = await CategorieService.create({ nom, description }, organizationId);
      res.status(201).json(categorie);
    } catch (err) {
      console.error("Erreur création catégorie:", err);
      console.error("Error stack:", (err as Error).stack);
      res.status(500).json({
        message: "Erreur création catégorie",
        error: err instanceof Error ? err.message : String(err)
      });
    }
  },

  // ✅ Mettre à jour une catégorie
  update: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { nom, description } = req.body;
      const categorie = await CategorieService.update(id, { nom, description });
      res.json(categorie);
    } catch (err) {
      console.error("Erreur update catégorie:", err);
      res.status(500).json({ message: "Erreur update catégorie" });
    }
  },

  // Supprimer une catégorie
  delete: async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await CategorieService.delete(id);
      res.json({ message: "Catégorie supprimée avec succès" });
    } catch (err) {
      console.error("Erreur delete catégorie:", err);
      res.status(500).json({ message: "Erreur delete catégorie" });
    }
  },

  // ✅ Obtenir les cours d’une catégorie
  getCoursesByCategorie: async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = (req as any).user;
    const organizationId = user?.organizationId;

    try {
      const where: any = { categorieId: id };
      if (organizationId) {
        where.organizationId = organizationId;
      }

      // Hide archived courses from participants
      if (user?.role === "PARTICIPANT") {
        where.isArchived = false;
      }

      const courses = await prisma.cours.findMany({
        where,
        include: { categorie: true },
        orderBy: { createdAt: "desc" },
      });

      if (courses.length === 0)
        return res
          .status(404)
          .json({ message: "Aucun cours trouvé pour cette catégorie." });

      res.json(courses);
    } catch (error) {
      console.error("Erreur getCoursesByCategorie:", error);
      res
        .status(500)
        .json({ message: "Erreur lors du chargement des cours", error });
    }
  },

  // ✅ Récupérer tous les cours avec leurs catégories
  getAllCoursesWithCategorie: async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const organizationId = user?.organizationId;

      const where: any = organizationId ? { organizationId } : {};

      // Hide archived courses from participants
      if (user?.role === "PARTICIPANT") {
        where.isArchived = false;
      }

      const courses = await prisma.cours.findMany({
        where,
        include: { categorie: true },
        orderBy: { createdAt: "desc" },
      });
      res.json(courses);
    } catch (error) {
      console.error("Erreur getAllCoursesWithCategorie:", error);
      res
        .status(500)
        .json({ message: "Erreur lors du chargement des cours", error });
    }
  },
};
