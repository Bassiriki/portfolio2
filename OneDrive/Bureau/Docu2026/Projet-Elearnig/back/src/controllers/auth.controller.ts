// src/controllers/UserController.ts
import bcrypt from "bcrypt";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import prisma from "../config/client";

const SECRET = process.env.JWT_SECRET || "secret123";

/**
 * 🔹 Enregistrement d'un utilisateur
 * - Un utilisateur non connecté ne peut pas s'inscrire.
 * - SUPERADMIN peut créer des utilisateurs avec n'importe quel rôle (ADMIN, GESTIONNAIRE, PARTICIPANT).
 * - ADMIN peut créer des utilisateurs avec les rôles GESTIONNAIRE et PARTICIPANT uniquement.
 * - Seul un SUPERADMIN peut attribuer le rôle ADMIN.
 */
export const register = async (req: Request, res: Response) => {
  const authUser = (req as any).user; // récupéré depuis le middleware JWT
  const { username, lastname, firstname, telephone, adresse, email, password, role, organizationId } = req.body;

  if (!username || !lastname || !firstname || !telephone || !adresse || !email || !password) {
    return res.status(400).json({ message: "Tous les champs sont obligatoires" });
  }

  // 🔒 Validation du mot de passe
  if (password.length < 6) {
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères" });
  }
  if (!/\d/.test(password)) {
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins un chiffre" });
  }

  try {
    // Vérifie si l'email ou le username existe déjà
    const existEmail = await prisma.user.findUnique({ where: { email } });
    if (existEmail) return res.status(400).json({ message: "❌ Cet email est déjà utilisé" });

    const existUsername = await prisma.user.findUnique({ where: { username } });
    if (existUsername) return res.status(400).json({ message: "❌ Ce nom d'utilisateur est déjà utilisé" });

    const hashed = await bcrypt.hash(password, 10);

    // ✅ Gestion des rôles lors de l'inscription
    let finalRole = "PARTICIPANT";
    let finalOrganizationId = null;

    if (authUser && authUser.role === "SUPERADMIN") {
      finalRole = role || "PARTICIPANT";
      // Nettoyage de l'ID organisation : si c'est vide ou "null", on met null
      finalOrganizationId = (organizationId && organizationId !== "null" && organizationId !== "") ? organizationId : null;
    } else if (authUser && authUser.role === "ADMIN") {
      finalRole = role || "PARTICIPANT";
      if (finalRole === "ADMIN" || finalRole === "SUPERADMIN") {
        return res.status(403).json({ message: "❌ Seul un SUPERADMIN peut attribuer le rôle ADMIN" });
      }
      finalOrganizationId = authUser.organizationId;
    }

    const user = await prisma.user.create({
      data: {
        username,
        lastname,
        firstname,
        telephone,
        adresse,
        email,
        password: hashed,
        role: finalRole as any,
        organizationId: finalOrganizationId,
      },
    });

    return res.status(201).json({ message: "✅ Utilisateur créé avec succès", user });
  } catch (error: any) {
    console.error("Erreur register:", error);

    // Erreurs Prisma connues
    if (error.code === 'P2002') {
      const target = error.meta?.target || '';
      if (target.includes('email')) return res.status(400).json({ message: "❌ Cet email est déjà utilisé" });
      if (target.includes('username')) return res.status(400).json({ message: "❌ Ce nom d'utilisateur est déjà utilisé" });
    }

    if (error.code === 'P2003') {
      return res.status(400).json({ message: "❌ L'organisation sélectionnée n'existe pas dans la base de données." });
    }

    return res.status(500).json({ message: "Erreur interne du serveur", detail: error.message });
  }
};

/**
 * 🔹 Connexion utilisateur
 * - Vérifie l’email et le mot de passe.
 * - Retourne un JWT valide pour 24h.
 */
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    console.log("🔍 Login attempt for email:", email);

    const user = await prisma.user.findUnique({
      where: { email },
      include: { organization: true }
    });
    if (!user) {
      console.log("❌ User not found:", email);
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // 🔹 Vérification si le compte utilisateur est actif
    if (user.isActive === false) {
      console.log("❌ User account inactive:", email);
      return res.status(403).json({ message: "Votre compte a été désactivé. Veuillez contacter votre administrateur." });
    }

    // 🔹 Vérification si l'organisation est active (si l'utilisateur est lié à une organisation)
    if (user.organization && user.organization.isActive === false) {
      console.log("❌ Organization inactive for user:", email);
      return res.status(403).json({ message: "Votre organisation a été désactivée. Accès refusé." });
    }

    console.log("✅ User found:", { id: user.id, username: user.username, role: user.role, organization: user.organization?.name });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      console.log("❌ Invalid password for:", email);
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    console.log("✅ Password valid, generating token...");

    // Génère un token JWT contenant id + rôle + username + organizationId
    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        username: user.username,
        organizationId: user.organizationId
      },
      SECRET,
      { expiresIn: "5h" }
    );

    console.log("✅ Token generated, sending response with user data:", {
      id: user.id,
      username: user.username,
      firstname: user.firstname,
      lastname: user.lastname,
      role: user.role,
      organization: user.organization?.name
    });

    res.json({
      message: "Connexion réussie ✅",
      token,
      role: user.role,
      id: user.id,
      username: user.username,
      firstname: user.firstname,
      lastname: user.lastname,
      organizationId: user.organizationId,
      organizationName: user.organization?.name,
      organizationLogo: user.organization?.logo,
    });
  } catch (error: any) {
    console.error("❌❌❌ Erreur login:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ message: "Erreur interne du serveur", error: error.message });
  }
};

/**
 * 🔹 Récupérer tous les utilisateurs
 * - SUPERADMIN : Voit tous les utilisateurs
 * - ADMIN : Voit uniquement les utilisateurs de son organisation
 * - GESTIONNAIRE : Voit uniquement les utilisateurs de son organisation
 */
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const authUser = (req as any).user; // Récupéré depuis le middleware JWT

    // Construire le filtre en fonction du rôle
    let whereClause: any = {};

    if (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") {
      // ADMIN et GESTIONNAIRE voient uniquement les utilisateurs de leur organisation
      if (!authUser.organizationId) {
        return res.status(400).json({
          message: "❌ Vous devez être lié à une organisation"
        });
      }
      whereClause = {
        organizationId: authUser.organizationId
      };
    }
    // SUPERADMIN voit tous les utilisateurs (whereClause reste vide)

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true, username: true, lastname: true, firstname: true, telephone: true, adresse: true, email: true, role: true, organizationId: true, organization: { select: { name: true } }, createdAt: true,
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json(users);
  } catch (error: any) {
    console.error("Erreur getAllUsers:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

/**
 * 🔹 Supprimer un utilisateur par ID
 * - SUPERADMIN : Peut supprimer n'importe quel utilisateur
 * - ADMIN : Peut supprimer uniquement les utilisateurs de son organisation
 */
export const deleteUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  const authUser = (req as any).user;

  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    if (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") {
      if (user.organizationId !== authUser.organizationId) {
        return res.status(403).json({
          message: "❌ Vous ne pouvez supprimer que les utilisateurs de votre organisation"
        });
      }
    }

    await prisma.user.delete({ where: { id } });
    res.json({ message: "✅ Utilisateur supprimé avec succès" });
  } catch (error: any) {
    console.error("Erreur deleteUserById:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};

/**
 * - SUPERADMIN : Peut modifier n'importe quel utilisateur
 * - ADMIN : Peut modifier uniquement les utilisateurs de son organisation
 * - ADMIN ne peut pas modifier le rôle d'un utilisateur en ADMIN ou SUPERADMIN
 * - quand je me connecte avec par exemple participant et que sans deconnection  je me connecter avec admin le participant se deconnecte automatique je veux tt le monde se connecte en mm temps 
 */
export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { username, lastname, firstname, telephone, adresse, email, password, role } = req.body;
  const authUser = (req as any).user;

  try {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    if (authUser.role === "ADMIN" || authUser.role === "GESTIONNAIRE") {
      if (user.organizationId !== authUser.organizationId) {
        return res.status(403).json({
          message: " Vous ne pouvez modifier que les utilisateurs de votre organisation"
        });
      }

      if (role && (role === "ADMIN" || role === "SUPERADMIN")) {
        return res.status(403).json({
          message: " Seul un SUPERADMIN peut attribuer le rôle ADMIN ou SUPERADMIN"
        });
      }
    }

    // ✅ Vérification de l'unicité de l'ADMIN lors de la mise à jour du rôle
    if (role === "ADMIN") {
      const targetOrgId = user.organizationId;
      if (targetOrgId) {
        const existingAdmin = await prisma.user.findFirst({
          where: {
            organizationId: targetOrgId,
            role: "ADMIN",
            NOT: { id: id } // Exclure l'utilisateur en cours de modification
          }
        });

        if (existingAdmin) {
          return res.status(400).json({
            message: "❌ Cette organisation possède déjà un administrateur."
          });
        }
      }
    }

    let hashedPassword = user.password;
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères" });
      }
      if (!/\d/.test(password)) {
        return res.status(400).json({ message: "Le mot de passe doit contenir au moins un chiffre" });
      }
      hashedPassword = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        username, lastname, firstname, telephone, adresse, email, password: hashedPassword, role,
      },
    });

    res.json({ message: "user modifié avec succès", user: updatedUser });
  } catch (error: any) {
    console.error("Erreur updateUser:", error);
    res.status(500).json({ message: "Erreur interne du serveur" });
  }
};
