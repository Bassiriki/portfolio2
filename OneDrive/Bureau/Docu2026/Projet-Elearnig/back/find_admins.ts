import { PrismaClient, Role } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("=== Searching for SUPERADMIN users ===");
    const superAdmins = await prisma.user.findMany({
        where: { role: Role.SUPERADMIN },
        select: {
            id: true,
            username: true,
            email: true,
            role: true,
        }
    });
    console.log(`Found ${superAdmins.length} SUPERADMIN(s):`);
    superAdmins.forEach(user => {
        console.log(`  - ${user.username} (${user.email}) - Role: ${user.role}`);
    });

    console.log("\n=== Searching for ADMIN users ===");
    const admins = await prisma.user.findMany({
        where: { role: Role.ADMIN },
        select: {
            id: true,
            username: true,
            email: true,
            role: true,
        }
    });
    console.log(`Found ${admins.length} ADMIN(s):`);
    admins.forEach(user => {
        console.log(`  - ${user.username} (${user.email}) - Role: ${user.role}`);
    });

    console.log("\n=== Searching for users with email containing 'super' or 'admin' ===");
    const potentialAdmins = await prisma.user.findMany({
        where: {
            OR: [
                { email: { contains: 'super' } },
                { email: { contains: 'admin' } },
                { username: { contains: 'super' } },
                { username: { contains: 'admin' } }
            ]
        },
        select: {
            id: true,
            username: true,
            email: true,
            role: true,
        }
    });
    console.log(`Found ${potentialAdmins.length} potential admin user(s):`);
    potentialAdmins.forEach(user => {
        console.log(`  - ${user.username} (${user.email}) - Role: ${user.role}`);
    });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
