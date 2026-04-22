import { Router } from 'express';
import { requestForgotPassword, resetPassword, verifyResetToken } from '../controllers/forgotPasswordController';

const router = Router();

// Demander un lien de réinitialisation
router.post('/request', requestForgotPassword);

// Vérifier le token (quand l'utilisateur arrive sur la page front)
router.post('/verify-token', verifyResetToken);

// Changer le mot de passe
router.post('/reset', resetPassword);

export default router;
