import { Router } from 'express';
import * as quizController from '../controllers/quizcontrollers';


import { verifyToken } from '../middleware/auth';

const router = Router();


router.get('/', verifyToken, quizController.getAllQuizzes);
router.get('/:id', verifyToken, quizController.getQuizById);
router.post('/', verifyToken, quizController.createQuiz);
router.put('/:id', verifyToken, quizController.updateQuiz);
//router.delete('/:id', quizController.deleteQuiz);


export default router;