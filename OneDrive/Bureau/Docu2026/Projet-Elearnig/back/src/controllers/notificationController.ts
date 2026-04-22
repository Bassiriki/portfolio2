import { Request, Response } from "express";
import * as notificationService from "../service/notificationService";

export const createNotification = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const organizationId = user?.organizationId;

        const notification = await notificationService.createNotification(req.body, organizationId);
        res.status(201).json(notification);
    } catch (error) {
        console.error("Error creating notification:", error);
        res.status(500).json({ error: "Failed to create notification" });
    }
};

export const getAllNotifications = async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;
        const organizationId = user?.organizationId;

        const notifications = await notificationService.getAllNotifications(organizationId);
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch notifications" });
    }
};

export const getMyNotifications = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.userId || (req as any).user?.id;
        if (!userId) return res.status(401).json({ error: "User not authenticated" });

        const notifications = await notificationService.getUnreadNotificationsByUser(userId);
        res.json(notifications);
    } catch (error) {
        console.error("Error fetching my notifications:", error);
        res.status(500).json({ error: "Failed to fetch notifications" });
    }
};

export const getNotificationById = async (req: Request, res: Response) => {
    try {
        const notification = await notificationService.getNotificationById(req.params.id);
        if (!notification) return res.status(404).json({ error: "Notification not found" });
        res.json(notification);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch notification" });
    }
};

export const updateNotification = async (req: Request, res: Response) => {
    try {
        const notification = await notificationService.updateNotification(req.params.id, req.body);
        res.json(notification);
    } catch (error) {
        res.status(500).json({ error: "Failed to update notification" });
    }
};

export const deleteNotification = async (req: Request, res: Response) => {
    try {
        await notificationService.deleteNotification(req.params.id);
        res.json({ message: "Notification deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Failed to delete notification" });
    }
};
