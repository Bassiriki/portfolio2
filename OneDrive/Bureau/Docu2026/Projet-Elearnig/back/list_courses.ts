
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function list() {
    const courses = await prisma.cours.findMany({
        select: { id: true, titre: true }
    });
    console.log('Total courses:', courses.length);
    courses.forEach(c => console.log(`${c.id}: ${c.titre}`));
}

list()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
