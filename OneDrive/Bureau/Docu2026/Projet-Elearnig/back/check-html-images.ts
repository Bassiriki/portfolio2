import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkContentImages() {
    console.log('🔍 Inspection du contenu HTML et des miniatures...\n');

    try {
        // 1. Vérifier les miniatures (Thumbnails)
        const thumbnails = await prisma.courseContent.findMany({
            where: { thumbnail: { not: null } },
            select: { id: true, titre: true, thumbnail: true },
            take: 3
        });

        console.log('🖼️  Exemples de Miniatures dans la DB :');
        thumbnails.forEach(t => {
            console.log(`   - ${t.titre}: ${t.thumbnail}`);
        });

        // 2. Vérifier le contenu HTML (Rich Text)
        const htmlContents = await prisma.courseContent.findMany({
            where: { content: { contains: '<img' } },
            select: { id: true, titre: true, content: true },
            take: 3
        });

        console.log('\n📝 Exemples d\'images dans le texte (HTML) :');
        htmlContents.forEach(c => {
            // Extraire les balises img pour l'affichage
            const imgMatches = c.content?.match(/<img[^>]+src="([^">]+)"/g);
            if (imgMatches) {
                console.log(`   - ${c.titre}:`);
                imgMatches.forEach(img => console.log(`     ${img}`));
            }
        });

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkContentImages();
