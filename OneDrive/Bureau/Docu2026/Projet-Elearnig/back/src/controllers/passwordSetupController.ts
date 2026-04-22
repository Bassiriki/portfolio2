import bcrypt from 'bcrypt';
import { Request, Response } from 'express';
import prisma from '../config/client';
import { verifyPasswordSetupToken } from '../service/emailService';

/**
 * Vérifie la validité d'un token de création de mot de passe
 */
export async function verifyToken(req: Request, res: Response) {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ error: 'Token requis' });
        }

        const decoded = verifyPasswordSetupToken(token);

        if (!decoded) {
            return res.status(400).json({ error: 'Token invalide ou expiré' });
        }

        // Vérifier que l'utilisateur existe
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: {
                id: true,
                email: true,
                firstname: true,
                lastname: true
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        res.json({
            success: true,
            user: {
                email: user.email,
                firstname: user.firstname,
                lastname: user.lastname
            }
        });
    } catch (error: any) {
        console.error('Erreur vérification token:', error);
        res.status(500).json({ error: 'Erreur lors de la vérification du token' });
    }
}

/**
 * Crée le mot de passe pour un utilisateur via le token
 */
export async function setupPassword(req: Request, res: Response) {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({ error: 'Token et mot de passe requis' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
        }
        if (!/\d/.test(password)) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins un chiffre' });
        }

        const decoded = verifyPasswordSetupToken(token);

        if (!decoded) {
            return res.status(400).json({ error: 'Token invalide ou expiré' });
        }

        // Vérifier que l'utilisateur existe
        const user = await prisma.user.findUnique({
            where: { id: decoded.userId }
        });

        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        // Hasher le mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Mettre à jour le mot de passe
        await prisma.user.update({
            where: { id: decoded.userId },
            data: {
                password: hashedPassword,
                isActive: true
            }
        });

        res.json({
            success: true,
            message: 'Mot de passe créé avec succès. Vous pouvez maintenant vous connecter.'
        });
    } catch (error: any) {
        console.error('Erreur création mot de passe:', error);
        res.status(500).json({ error: 'Erreur lors de la création du mot de passe' });
    }
}
