import { Router } from "express";
import prisma from "../config/client";
import { UserCoursController } from "../controllers/userCoursController";
import { verifyToken } from "../middleware/auth";

const router = Router();

// ASSIGNATION D’UN COURS
router.post("/assign", UserCoursController.assign);

// LISTE DES COURS ASSIGNÉS (PAR USER)
router.get("/assigned/:userId", UserCoursController.getAssigned);

// LISTE DE TOUS LES COURS ASSIGNÉS (ADMIN)
router.get("/all", verifyToken, UserCoursController.getAllAssigned);

// MARQUER COMME TERMINÉ 
router.put("/complete/:id", UserCoursController.complete);

// MISE À JOUR PROGRESSION
router.patch("/progress/:id", UserCoursController.updateProgress);

// VÉRIFIER STATUT ASSIGNATION
router.get("/status/:userId/:coursId", UserCoursController.checkStatus);

// RÉCUPÉRER UNE SESSION PAR ID
router.get("/session/:id", async (req, res) => {
  try {
    const record = await prisma.userCours.findUnique({
      where: { id: req.params.id }
    });
    if (!record) return res.status(404).json({ message: "Session introuvable" });
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// RÉCUPÉRER LE COURS COMPLET DEPUIS userCours
router.get("/:id", async (req, res) => {
  try {
    const record = await prisma.userCours.findUnique({
      where: { id: req.params.id },
      include: {
        cours: {
          include: {
            quiz: true
          }
        }
      },
    });
    if (!record) return res.status(404).json({ message: "Affectation introuvable" });
    res.json(record.cours);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

export default router;
