import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function resetAdminPassword() {
    const adminEmail = "admin@hmp.com";
    const newPassword = "admin123"; // Default password

    console.log(`🔧 Resetting password for ${adminEmail}...\n`);

    const admin = await prisma.user.findUnique({
        where: { email: adminEmail },
    });

    if (!admin) {
        console.log(`❌ Admin user not found with email: ${adminEmail}`);
        return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
        where: { email: adminEmail },
        data: { password: hashedPassword },
    });

    console.log(`✅ Password reset successfully!`);
    console.log(`\nLogin credentials:`);
    console.log(`  Email: ${adminEmail}`);
    console.log(`  Password: ${newPassword}`);
    console.log(`\n⚠️  IMPORTANT: Change this password immediately after logging in!`);
}

resetAdminPassword()
    .catch((e) => {
        console.error("❌ Error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
