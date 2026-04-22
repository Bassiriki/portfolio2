import { Request, Response } from "express";
import * as joiService from "../service/joiService";
import { MinioService } from "../service/minioService";
import { createJOISchema, updateJOISchema } from "../validation/joiValidation";

export const createJOI = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const organizationId = user?.organizationId;

        const { titre, description, quiz, startDate, endDate, isPublic } = req.body;
        let image = null;
        if (req.file) {
            const fileName = await MinioService.uploadFile(req.file, "joi");
            image = await MinioService.getFileUrl(fileName);
        }

        const quizData = typeof quiz === 'string' ? JSON.parse(quiz) : quiz;

        const joiData = {
            titre,
            description,
            image,
            startDate,
            endDate,
            quiz: quizData,
            isPublic: isPublic === 'true' || isPublic === true
        };

        // Validate the data
        const { error, value } = createJOISchema.validate(joiData, { abortEarly: false });
        if (error) {
            return res.status(400).json({
                error: "Validation failed",
                details: error.details.map((d: any) => d.message)
            });
        }

        const joi = await joiService.createJOI(value, organizationId);
        res.status(201).json(joi);
    } catch (error) {
        console.error("Error creating JOI:", error);
        res.status(500).json({ error: "Failed to create JOI" });
    }
};

export const updateJOI = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { titre, description, quiz, startDate, endDate, isPublic } = req.body;
        let image = undefined;
        if (req.file) {
            const fileName = await MinioService.uploadFile(req.file, "joi");
            image = await MinioService.getFileUrl(fileName);
        }

        const quizData = typeof quiz === 'string' ? JSON.parse(quiz) : quiz;

        const joiData = {
            titre,
            description,
            image,
            startDate,
            endDate,
            quiz: quizData,
            isPublic: isPublic === 'true' || isPublic === true
        };

        // Validate the data
        const { error, value } = updateJOISchema.validate(joiData, { abortEarly: false });
        if (error) {
            console.error("Validation Error Details:", JSON.stringify(error.details, null, 2));
            return res.status(400).json({
                error: "Validation failed",
                details: error.details.map((d: any) => d.message)
            });
        }

        const result = await joiService.updateJOI(id, value);
        res.json(result);
    } catch (error) {
        console.error("Error updating JOI:", error);
        res.status(500).json({ error: "Failed to update JOI" });
    }
};

export const getAllJOI = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const organizationId = user?.organizationId;

        const jois = await joiService.getAllJOI(organizationId);
        res.json(jois);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch JOIs" });
    }
};

export const getJOIById = async (req: Request, res: Response) => {
    try {
        const joi = await joiService.getJOIById(req.params.id);
        if (!joi) return res.status(404).json({ error: "JOI not found" });
        res.json(joi);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch JOI" });
    }
};

export const deleteJOI = async (req: Request, res: Response) => {
    try {
        await joiService.deleteJOI(req.params.id);
        res.json({ message: "JOI deleted successfully" });
    } catch (error) {
        console.error("Error deleting JOI:", error);
        res.status(500).json({ error: "Failed to delete JOI" });
    }
};
