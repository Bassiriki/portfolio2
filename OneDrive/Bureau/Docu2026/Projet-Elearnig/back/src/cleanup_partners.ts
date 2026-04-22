import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function cleanPartners() {
    const partners = await prisma.partner.findMany();
    console.log(`Found ${partners.length} partners to check.`);

    for (const partner of partners) {
        if (partner.logo && partner.logo.startsWith('http')) {
            try {
                const url = new URL(partner.logo);
                // Format: /holimpiade/partners/filename
                const parts = url.pathname.split('/holimpiade/');
                if (parts.length > 1) {
                    const newPath = parts[1];
                    console.log(`Updating partner ${partner.name}: ${partner.logo} -> ${newPath}`);
                    await prisma.partner.update({
                        where: { id: partner.id },
                        data: { logo: newPath }
                    });
                }
            } catch (e) {
                console.error(`Failed to parse URL for partner ${partner.name}: ${partner.logo}`);
            }
        }
    }
}

cleanPartners()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
