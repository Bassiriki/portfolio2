import express from 'express';
import { setupPassword, verifyToken } from '../controllers/passwordSetupController';

const router = express.Router();

// Vérifier la validité d'un token
router.post('/verify-token', verifyToken);

// Créer le mot de passe
router.post('/setup', setupPassword);

export default router;
