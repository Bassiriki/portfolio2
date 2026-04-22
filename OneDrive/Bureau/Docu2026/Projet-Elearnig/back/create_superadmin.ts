import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
    // ========== SUPERADMIN ==========
    const superAdminEmail = "superadmin@hmp.com";
    const superAdminUsername = "superadmin_hmp";
    const superAdminPassword = "SuperAdmin123!"; // Mot de passe par défaut
    
    console.log(`\nChecking if SuperAdmin ${superAdminEmail} exists...`);

    const existingSuperAdminByEmail = await prisma.user.findUnique({
        where: { email: superAdminEmail },
    });

    const existingSuperAdminByUsername = await prisma.user.findUnique({
        where: { username: superAdminUsername },
    });

    if (!existingSuperAdminByEmail && !existingSuperAdminByUsername) {
        console.log("Creating SuperAdmin user...");

        const hashedSuperAdminPassword = await bcrypt.hash(superAdminPassword, 10);

        await prisma.user.create({
            data: {
                username: superAdminUsername,
                lastname: "SuperAdmin",
                firstname: "System",
                telephone: "00000000",
                adresse: "System",
                email: superAdminEmail,
                password: hashedSuperAdminPassword,
                role: Role.SUPERADMIN,
            },
        });

        console.log(`✅ SuperAdmin created successfully!`);
        console.log(`📧 Email: ${superAdminEmail}`);
        console.log(`👤 Username: ${superAdminUsername}`);
        console.log(`🔑 Password: ${superAdminPassword}`);
        console.log(`\n⚠️  IMPORTANT: Changez ce mot de passe après la première connexion!`);
    } else {
        console.log("SuperAdmin already exists.");
    }

    console.log("\n🎉 Setup complete!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
