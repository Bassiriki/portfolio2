import express from 'express';
import * as Controller from '../controllers/salleCoursController';
import { verifyToken } from '../middleware/auth';

const router = express.Router();

// Routes pour les cours d'une salle
router.get('/salles/:salleId/cours', verifyToken, Controller.getSalleCours);
router.post('/salles/:salleId/cours', verifyToken, Controller.assignCours);
router.post('/salles/:salleId/cours/batch', verifyToken, Controller.assignMultipleCours);
router.delete('/salles/:salleId/cours/:coursId', verifyToken, Controller.removeCours);

// Routes pour les salles d'un cours
router.get('/cours/:coursId/salles', verifyToken, Controller.getCoursSalles);

export default router;
