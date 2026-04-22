import express from 'express';
import * as SalleController from '../controllers/salleController';
import { verifyToken } from '../middleware/auth';

const router = express.Router();

router.post('/', verifyToken, SalleController.createSalle);
router.put('/:id', verifyToken, SalleController.updateSalle);
router.delete('/:id', verifyToken, SalleController.deleteSalle);
router.get('/:id', verifyToken, SalleController.getSalleById);
router.get('/organization/:organizationId', verifyToken, SalleController.getSallesByOrganization);
router.get('/', verifyToken, SalleController.getAllSalles);

export default router;
