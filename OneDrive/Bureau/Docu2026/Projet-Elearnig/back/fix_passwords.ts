import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function fixPasswords() {
    console.log("🔧 Fixing Password Issues\n");

    // Get all users
    const allUsers = await prisma.user.findMany({
        select: {
            id: true,
            username: true,
            email: true,
            password: true,
        },
    });

    console.log(`Found ${allUsers.length} users\n`);

    for (const user of allUsers) {
        // Check if password is properly hashed (bcrypt hashes are 60 chars and start with $2a$, $2b$, or $2y$)
        const isBcryptFormat = /^\$2[aby]\$\d{2}\$/.test(user.password) && user.password.length === 60;

        if (!isBcryptFormat) {
            console.log(`❌ User "${user.username}" (${user.email}) has an unhashed password!`);
            console.log(`   Current password (plain text): ${user.password}`);

            // Hash the plain text password
            const hashedPassword = await bcrypt.hash(user.password, 10);

            // Update the user with the hashed password
            await prisma.user.update({
                where: { id: user.id },
                data: { password: hashedPassword },
            });

            console.log(`   ✅ Password has been hashed and updated`);
            console.log(`   New hash: ${hashedPassword}\n`);
        } else {
            console.log(`✅ User "${user.username}" (${user.email}) has a properly hashed password\n`);
        }
    }

    console.log("\n🎉 Password fix complete!");
    console.log("\n📝 Summary:");
    console.log("All users now have properly hashed passwords.");
    console.log("\nYou can now log in with:");

    const updatedUsers = await prisma.user.findMany({
        select: {
            username: true,
            email: true,
        },
    });

    updatedUsers.forEach((user) => {
        console.log(`  - Email: ${user.email}`);
    });

    console.log("\n⚠️  IMPORTANT: If a user's password was previously stored in plain text,");
    console.log("   they should use that SAME password to log in (it's now properly hashed).");
}

fixPasswords()
    .catch((e) => {
        console.error("❌ Error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
