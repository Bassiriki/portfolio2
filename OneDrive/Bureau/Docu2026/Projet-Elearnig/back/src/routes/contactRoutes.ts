import { Request, Response, Router } from 'express';
import { sendContactEmail } from '../service/emailService';

const router = Router();

/**
 * POST /api/contact
 * Envoie un email de contact depuis le formulaire de la landing page
 */
router.post('/', async (req: Request, res: Response) => {
    try {
        const { name, email, subject, message } = req.body;

        // Validation des champs
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                error: 'Tous les champs sont requis (name, email, subject, message)'
            });
        }

        // Validation de l'email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                error: 'Format d\'email invalide'
            });
        }

        // Envoi de l'email
        await sendContactEmail(name, email, subject, message);

        return res.status(200).json({
            message: 'Message envoyé avec succès',
            success: true
        });
    } catch (error) {
        console.error('Erreur lors de l\'envoi du message de contact:', error);
        return res.status(500).json({
            error: 'Erreur lors de l\'envoi du message',
            success: false
        });
    }
});

export default router;
