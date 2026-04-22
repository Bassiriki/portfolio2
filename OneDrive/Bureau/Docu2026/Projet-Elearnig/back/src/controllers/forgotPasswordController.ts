import bcrypt from 'bcrypt';
import { Request, Response } from 'express';
import prisma from '../config/client';
import { sendForgotPasswordEmail, verifyPasswordToken } from '../service/emailService';

/**
 * Gère la demande de réinitialisation de mot de passe (envoi d'email)
 */
export async function requestForgotPassword(req: Request, res: Response) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email requis' });
        }

        // Vérifier si l'utilisateur existe
        const user = await prisma.user.findUnique({
            where: { email }
        });

        // Pour des raisons de sécurité, on ne dit pas explicitement si l'email existe ou non
        // mais ici, pour aider l'utilisateur, on peut être un peu plus explicite ou rester discret
        if (!user) {
            return res.json({
                success: true,
                message: 'Si cet email correspond à un compte, un lien de réinitialisation a été envoyé.'
            });
        }

        // Envoyer l'email
        await sendForgotPasswordEmail(
            user.email,
            user.firstname,
            user.lastname,
            user.id
        );

        res.json({
            success: true,
            message: 'Un lien de réinitialisation a été envoyé à votre adresse email.'
        });
    } catch (error: any) {
        console.error('Erreur demande forgot password:', error);
        res.status(500).json({ error: 'Erreur lors de la demande de réinitialisation' });
    }
}

/**
 * Vérifie la validité d'un token de réinitialisation
 */
export async function verifyResetToken(req: Request, res: Response) {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ error: 'Token requis' });
        }

        const decoded = verifyPasswordToken(token, 'forgot_password');

        if (!decoded) {
            return res.status(400).json({ error: 'Token invalide ou expiré' });
        }

        const user = await prisma.user.findUnique({
            where: { id: decoded.userId },
            select: { email: true, firstname: true, lastname: true }
        });

        if (!user) {
            return res.status(404).json({ error: 'Utilisateur non trouvé' });
        }

        res.json({
            success: true,
            user: { email: user.email, firstname: user.firstname, lastname: user.lastname }
        });
    } catch (error: any) {
        console.error('Erreur vérification token reset:', error);
        res.status(500).json({ error: 'Erreur lors de la vérification du token' });
    }
}

/**
 * Réinitialise le mot de passe
 */
export async function resetPassword(req: Request, res: Response) {
    try {
        const { token, password } = req.body;

        if (!token || !password) {
            return res.status(400).json({ error: 'Token et nouveau mot de passe requis' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères' });
        }
        if (!/\d/.test(password)) {
            return res.status(400).json({ error: 'Le mot de passe doit contenir au moins un chiffre' });
        }

        const decoded = verifyPasswordToken(token, 'forgot_password');

        if (!decoded) {
            return res.status(400).json({ error: 'Token invalide ou expiré' });
        }

        // Hasher le nouveau mot de passe
        const hashedPassword = await bcrypt.hash(password, 10);

        // Mettre à jour l'utilisateur
        await prisma.user.update({
            where: { id: decoded.userId },
            data: {
                password: hashedPassword,
                isActive: true // S'il n'était pas actif, il le devient
            }
        });

        res.json({
            success: true,
            message: 'Votre mot de passe a été réinitialisé avec succès.'
        });
    } catch (error: any) {
        console.error('Erreur reset password:', error);
        res.status(500).json({ error: 'Erreur lors de la réinitialisation du mot de passe' });
    }
}
