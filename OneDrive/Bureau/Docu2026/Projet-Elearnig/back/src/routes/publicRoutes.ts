import { Router } from "express";
import { PublicController } from "../controllers/PublicController";

const router = Router();

router.get("/landing", PublicController.getLandingData);
router.get("/courses", PublicController.getPublicCourses);
router.get("/partners", PublicController.getPublicPartners);
router.get("/jois", PublicController.getPublicJOIs);
router.post("/contact", PublicController.submitContactForm);

export default router;
