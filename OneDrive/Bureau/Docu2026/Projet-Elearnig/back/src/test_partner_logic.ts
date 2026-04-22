import { PrismaClient } from '@prisma/client';
import { MinioService } from './service/minioService';

const prisma = new PrismaClient();

async function testPartnerApi() {
    console.log('=== Testing Partner API Logic ===\n');

    const partners = await prisma.partner.findMany();
    console.log(`Found ${partners.length} partners in DB\n`);

    for (const partner of partners.slice(0, 3)) {
        console.log(`Partner: ${partner.name}`);
        console.log(`  DB Logo: ${partner.logo}`);

        if (partner.logo && !partner.logo.startsWith('http') && !partner.logo.startsWith('/uploads')) {
            try {
                const url = await MinioService.getFileUrl(partner.logo);
                console.log(`  MinIO URL: ${url}`);
            } catch (e: any) {
                console.log(`  MinIO Error: ${e.message}`);
            }
        } else {
            console.log(`  Skipped (already a URL or local path)`);
        }
        console.log('');
    }
}

testPartnerApi()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
