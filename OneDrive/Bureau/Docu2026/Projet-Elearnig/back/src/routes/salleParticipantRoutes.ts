import express from 'express';
import * as Controller from '../controllers/salleParticipantController';
import { verifyToken } from '../middleware/auth';

const router = express.Router();

// Routes pour les participants d'une salle
router.get('/salles/:salleId/participants', verifyToken, Controller.getParticipants);
router.post('/salles/:salleId/participants', verifyToken, Controller.addParticipant);
router.post('/salles/:salleId/participants/batch', verifyToken, Controller.addMultipleParticipants);
router.delete('/salles/:salleId/participants/:userId', verifyToken, Controller.removeParticipant);

// Routes pour les salles d'un participant
router.get('/participants/:userId/salles', verifyToken, Controller.getUserSalles);

export default router;
