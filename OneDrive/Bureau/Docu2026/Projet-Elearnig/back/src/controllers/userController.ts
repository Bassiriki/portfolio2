import bcrypt from "bcrypt";
import { Request, Response } from "express";
import prisma from "../config/client";

// ================================================
// 🔐 1. Mise à jour du mot de passe
// ================================================
export const updatePassword = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id; // Récupération du user connecté
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        message: "Tous les champs sont obligatoires."
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Le nouveau mot de passe doit contenir au moins 6 caractères" });
    }
    if (!/\d/.test(newPassword)) {
      return res.status(400).json({ message: "Le nouveau mot de passe doit contenir au moins un chiffre" });
    }

    // 🟦 Vérification si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé."
      });
    }

    // 🟥 Vérification de l'ancien mot de passe
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "L'ancien mot de passe est incorrect."
      });
    }

    // 🟩 Hash du nouveau mot de passe
    const hashed = await bcrypt.hash(newPassword, 10);

    // 🟦 Mise à jour du mot de passe
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed }
    });

    res.json({ message: "Mot de passe mis à jour avec succès !" });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Erreur serveur."
    });
  }
};

// ================================================
// 👤 2. Récupérer un utilisateur par ID
// ================================================
export const getUserById = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur non trouvé"
      });
    }

    // 🔐 On retire le password
    const { password, ...safeUser } = user;

    return res.status(200).json(safeUser);

  } catch (error) {
    console.error("Erreur getUserById:", error);
    return res.status(500).json({
      message: "Erreur lors de la récupération de l'utilisateur",
      error
    });
  }
};

// ================================================
// 👥 3. Récupérer tous les utilisateurs
// ================================================
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const authUser = (req as any).user;
    let whereClause: any = {};

    if (authUser && (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE")) {
      if (!authUser.organizationId) {
        return res.status(403).json({ message: "Vous devez appartenir à une organisation." });
      }
      whereClause = { organizationId: authUser.organizationId };
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        username: true,
        lastname: true,
        firstname: true,
        telephone: true,
        adresse: true,
        email: true,
        role: true,
        organizationId: true,
        organization: {
          select: {
            name: true
          }
        },
        createdAt: true
      }
    });

    res.json(users);

  } catch (error: any) {
    console.error("Erreur getAllUsers:", error);
    res.status(500).json({
      message: "Erreur interne du serveur"
    });
  }
};

// ================================================
// 👥 4. Récupérer les utilisateurs disponibles pour une salle
// (utilisateurs qui ne sont pas déjà dans une autre salle)
// ================================================
export const getAvailableUsersForSalle = async (req: Request, res: Response) => {
  try {
    const { salleId } = req.params;

    // 1. Récupérer l'organisation de la salle
    const salle = await prisma.salle.findUnique({
      where: { id: salleId },
      select: { organizationId: true }
    });

    if (!salle) {
      return res.status(404).json({ message: "Salle non trouvée" });
    }

    // 2. Récupérer les participants de cette organisation qui ne sont dans AUCUNE salle
    // REGLE STRICTE : Un participant ne peut être que dans une seule salle à la fois.
    const availableUsers = await prisma.user.findMany({
      where: {
        role: "PARTICIPANT",
        organizationId: salle.organizationId,
        salles: {
          none: {} // Aucun enregistrement dans la table de jointure Participant
        }
      },
      select: {
        id: true,
        username: true,
        lastname: true,
        firstname: true,
        telephone: true,
        adresse: true,
        email: true,
        role: true,
        createdAt: true
      }
    });

    res.json(availableUsers);


  } catch (error: any) {
    console.error("Erreur getAvailableUsersForSalle:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération des utilisateurs disponibles",
      error
    });
  }
};


// ================================================
// ✏️ 5. Mettre à jour un utilisateur (Self or Admin)
// ================================================
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { username, lastname, firstname, telephone, adresse, email, role } = req.body;
    const authUser = (req as any).user;

    // Vérifier les droits : soit c'est l'utilisateur lui-même, soit un admin/superadmin
    if (authUser.id !== id && authUser.role !== 'ADMIN' && authUser.role !== 'SUPERADMIN') {
      return res.status(403).json({ message: "Vous n'avez pas le droit de modifier cet utilisateur." });
    }

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Préparer les données de mise à jour
    const updateData: any = {
      username,
      lastname,
      firstname,
      telephone,
      adresse,
    };

    // Autoriser la modification du rôle uniquement pour les SUPERADMIN
    if (authUser.role === 'SUPERADMIN' && role) {
      updateData.role = role;
    }

    // Mise à jour
    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        lastname: true,
        firstname: true,
        telephone: true,
        adresse: true,
        email: true,
        role: true,
        organizationId: true
      }
    });

    res.json(updatedUser);

  } catch (error: any) {
    console.error("Erreur updateUser:", error);
    res.status(500).json({
      message: "Erreur lors de la mise à jour de l'utilisateur",
      error
    });
  }
};


