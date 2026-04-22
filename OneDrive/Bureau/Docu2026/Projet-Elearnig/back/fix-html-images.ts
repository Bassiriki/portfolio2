import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixHtmlImages() {
    console.log('🔧 Nettoyage des images dans le contenu HTML...\n');

    let totalFixed = 0;

    try {
        // Récupérer tous les contenus avec des images
        const contents = await prisma.courseContent.findMany({
            where: {
                content: { contains: '<img' }
            }
        });

        console.log(`📝 Traitement de ${contents.length} contenus avec images...\n`);

        for (const content of contents) {
            if (!content.content) continue;

            let updatedHtml = content.content;
            let hasChanges = false;

            // Nettoyer les URLs signées dans les balises img
            // Pattern: src="http://localhost:9000/holimpiade/xxx/file.jpg?X-Amz-..."
            // Devient: src="/holimpiade/xxx/file.jpg"

            const imgPattern = /src="http:\/\/localhost:9000\/(holimpiade\/[^?"]+)(\?[^"]*)?"/g;

            updatedHtml = updatedHtml.replace(imgPattern, (match, path) => {
                hasChanges = true;
                return `src="/${path}"`;
            });

            // Aussi nettoyer les URLs HTTPS si elles existent
            const httpsPattern = /src="https:\/\/[^\/]+(holimpiade\/[^?"]+)(\?[^"]*)?"/g;

            updatedHtml = updatedHtml.replace(httpsPattern, (match, path) => {
                hasChanges = true;
                return `src="/${path}"`;
            });

            if (hasChanges) {
                await prisma.courseContent.update({
                    where: { id: content.id },
                    data: { content: updatedHtml }
                });

                console.log(`✅ Nettoyé: ${content.titre}`);
                console.log(`   Avant: ${content.content.substring(0, 150)}...`);
                console.log(`   Après: ${updatedHtml.substring(0, 150)}...\n`);
                totalFixed++;
            }
        }

        console.log(`\n✨ Terminé ! ${totalFixed} contenus mis à jour.`);
        console.log(`📝 Les images utilisent maintenant des chemins relatifs comme "/holimpiade/images/file.jpg"`);
        console.log(`   Le frontend ajoutera automatiquement "http://localhost:9000" devant.`);

    } catch (error) {
        console.error('❌ Erreur:', error);
    } finally {
        await prisma.$disconnect();
    }
}

fixHtmlImages();
