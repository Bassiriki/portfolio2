
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
    console.log("--- LIBÉRATION DES PARTICIPANTS ---");

    // Supprimer toutes les assignations de participants aux salles
    const deleted = await prisma.salleParticipant.deleteMany({});

    console.log(`Assignations supprimées : ${deleted.count}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
