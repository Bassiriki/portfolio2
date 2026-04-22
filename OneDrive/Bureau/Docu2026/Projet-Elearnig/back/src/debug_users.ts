
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
    console.log("--- DEBUG USERS & SALLES ---");
    const users = await prisma.user.findMany({
        include: { salles: true }
    });

    console.log(`Total Users: ${users.length}`);

    const participants = users.filter(u => u.role === 'PARTICIPANT');
    console.log(`Total Participants: ${participants.length}`);

    console.log("\n--- PARTICIPANT DETAILS ---");
    participants.forEach(p => {
        // Si l'utilisateur est dans une salle, on le montre
        if (p.salles.length > 0) {
            console.log(`[OCCUPE] User: ${p.username} (${p.email}) - Salles: ${p.salles.map(s => s.salleId).join(", ")}`);
        } else {
            console.log(`[LIBRE]  User: ${p.username} (${p.email})`);
        }
    });
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
