import prisma from "../config/client";

export class PartnerService {
    static async getAll() {
        return prisma.partner.findMany({
            orderBy: { createdAt: "desc" }
        });
    }

    static async create(data: any) {
        return prisma.partner.create({
            data: {
                name: data.name,
                logo: data.logo || null,
                website: data.website || null,
            }
        });
    }

    static async update(id: string, data: any) {
        return prisma.partner.update({
            where: { id },
            data: {
                name: data.name,
                logo: data.logo,
                website: data.website,
            }
        });
    }

    static async delete(id: string) {
        return prisma.partner.delete({
            where: { id }
        });
    }
}
