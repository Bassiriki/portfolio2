import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const userId = 'cmic23fk20000bqw0aqbb1myr';
    const coursId = 'cmic29v850001bqec3y1xcoqx';

    console.log(`Checking assignment for User: ${userId}, Course: ${coursId}`);

    const allAssignments = await prisma.userCours.findMany();
    console.log('Total assignments:', allAssignments.length);
    console.log('All assignments:', JSON.stringify(allAssignments, null, 2));

    const specific = await prisma.userCours.findFirst({
        where: {
            userId: userId,
            coursId: coursId
        }
    });

    if (specific) {
        console.log('✅ Assignment FOUND:', specific);
    } else {
        console.log('❌ Assignment NOT FOUND');
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
