import prisma from "../config/client";

export const createNotification = async (data: any, organizationId?: string) => {
    if (data.organizationIds && Array.isArray(data.organizationIds) && data.organizationIds.length > 0) {
        const notifications = await Promise.all(
            data.organizationIds.map((orgId: string) =>
                prisma.notification.create({
                    data: {
                        titre: data.titre,
                        message: data.message,
                        type: data.type || "INFO",
                        publishedBy: data.publishedBy,
                        isActive: true,
                        organizationId: orgId, // Assign to specific organization
                        userId: null,
                        salleId: null
                    }
                })
            )
        );
        return notifications[0]; // Return first one for compatibility
    }

    if (data.salleIds && Array.isArray(data.salleIds) && data.salleIds.length > 0) {
        const notifications = await Promise.all(
            data.salleIds.map((salleId: string) =>
                prisma.notification.create({
                    data: {
                        titre: data.titre,
                        message: data.message,
                        type: data.type || "INFO",
                        publishedBy: data.publishedBy,
                        isActive: true,
                        organizationId: data.organizationId || organizationId,
                        userId: null,
                        salleId: salleId
                    }
                })
            )
        );
        return notifications[0];
    }

    return prisma.notification.create({
        data: {
            titre: data.titre,
            message: data.message,
            type: data.type || "INFO",
            publishedBy: data.publishedBy,
            isActive: true,
            organizationId: data.organizationId || organizationId,
            userId: data.userId,
            salleId: data.salleId
        }
    });
};

export const getAllNotifications = async (organizationId?: string) => {
    const where: any = { isActive: true };
    if (organizationId) {
        where.organizationId = organizationId;
    }
    return prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
            salle: {
                select: { nom: true }
            },
            user: {
                select: { firstname: true, lastname: true }
            },
            organization: {
                select: { name: true }
            }
        }
    });
};

export const getUnreadNotificationsByUser = async (userId: string) => {
    // Get user details for organizationId
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { organizationId: true }
    });

    // Get user's salles
    const userSalles = await prisma.salleParticipant.findMany({
        where: { userId },
        select: { salleId: true }
    });
    const salleIds = userSalles.map(s => s.salleId);

    const whereConditions: any[] = [
        { userId }, // Personal notifications
        { salleId: { in: salleIds } } // Room notifications
    ];

    // Organization-wide notifications
    if (user?.organizationId) {
        whereConditions.push({
            AND: [
                { userId: null },
                { salleId: null },
                { organizationId: user.organizationId }
            ]
        });
    }

    // System-wide notifications (optional, if organizationId is null on notification)
    whereConditions.push({
        AND: [
            { userId: null },
            { salleId: null },
            { organizationId: null }
        ]
    });

    return prisma.notification.findMany({
        where: {
            isActive: true,
            OR: whereConditions
        },
        orderBy: { createdAt: 'desc' }
    });
};

export const getNotificationById = async (id: string) => {
    return prisma.notification.findUnique({
        where: { id }
    });
};

export const updateNotification = async (id: string, data: any) => {
    return prisma.notification.update({
        where: { id },
        data: {
            titre: data.titre,
            message: data.message,
            type: data.type,
            isActive: data.isActive
        }
    });
};

export const deleteNotification = async (id: string) => {
    return prisma.notification.update({
        where: { id },
        data: { isActive: false }
    });
};
