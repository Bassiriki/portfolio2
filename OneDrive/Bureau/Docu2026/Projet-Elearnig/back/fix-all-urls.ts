import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixAllUrls() {
    console.log('🔧 Starting URL fix process...\n');

    let totalFixed = 0;

    try {
        // Fix CourseContent videos and thumbnails
        const contents = await prisma.courseContent.findMany({
            where: {
                OR: [
                    { videoUrl: { not: null } },
                    { thumbnail: { not: null } }
                ]
            }
        });

        console.log(`📄 Processing ${contents.length} content items...\n`);

        for (const content of contents) {
            const updates: any = {};

            // Fix videoUrl
            if (content.videoUrl) {
                let fixedUrl = content.videoUrl;

                // Extract the file path from any URL format
                const pathMatch = fixedUrl.match(/holimpiade\/([^?]+)/);

                if (pathMatch) {
                    const filePath = pathMatch[1];
                    fixedUrl = `/holimpiade/${filePath}`;

                    if (fixedUrl !== content.videoUrl) {
                        updates.videoUrl = fixedUrl;
                        console.log(`✅ Fixed video: ${content.titre}`);
                        console.log(`   Old: ${content.videoUrl.substring(0, 80)}...`);
                        console.log(`   New: ${fixedUrl}\n`);
                        totalFixed++;
                    }
                }
            }

            // Fix thumbnail
            if (content.thumbnail) {
                let fixedUrl = content.thumbnail;

                const pathMatch = fixedUrl.match(/holimpiade\/([^?]+)/);

                if (pathMatch) {
                    const filePath = pathMatch[1];
                    fixedUrl = `/holimpiade/${filePath}`;

                    if (fixedUrl !== content.thumbnail) {
                        updates.thumbnail = fixedUrl;
                        console.log(`✅ Fixed thumbnail: ${content.titre}`);
                        totalFixed++;
                    }
                }
            }

            // Update if there are changes
            if (Object.keys(updates).length > 0) {
                await prisma.courseContent.update({
                    where: { id: content.id },
                    data: updates
                });
            }
        }

        // Fix Course images
        const courses = await prisma.cours.findMany({
            where: {
                OR: [
                    { image: { not: null } },
                    { photo: { not: null } }
                ]
            }
        });

        console.log(`\n📚 Processing ${courses.length} courses...\n`);

        for (const course of courses) {
            const updates: any = {};

            // Fix image
            if (course.image) {
                let fixedUrl = course.image;

                const pathMatch = fixedUrl.match(/holimpiade\/([^?]+)/);

                if (pathMatch) {
                    const filePath = pathMatch[1];
                    fixedUrl = `/holimpiade/${filePath}`;

                    if (fixedUrl !== course.image) {
                        updates.image = fixedUrl;
                        console.log(`✅ Fixed course image: ${course.titre}`);
                        totalFixed++;
                    }
                }
            }

            // Fix photo
            if (course.photo) {
                let fixedUrl = course.photo;

                const pathMatch = fixedUrl.match(/holimpiade\/([^?]+)/);

                if (pathMatch) {
                    const filePath = pathMatch[1];
                    fixedUrl = `/holimpiade/${filePath}`;

                    if (fixedUrl !== course.photo) {
                        updates.photo = fixedUrl;
                        totalFixed++;
                    }
                }
            }

            // Update if there are changes
            if (Object.keys(updates).length > 0) {
                await prisma.cours.update({
                    where: { id: course.id },
                    data: updates
                });
            }
        }

        // Fix JOI images
        const jois = await prisma.joi.findMany({
            where: {
                image: { not: null }
            }
        });

        console.log(`\n🎯 Processing ${jois.length} JOIs...\n`);

        for (const joi of jois) {
            if (joi.image) {
                let fixedUrl = joi.image;

                const pathMatch = fixedUrl.match(/holimpiade\/([^?]+)/);

                if (pathMatch) {
                    const filePath = pathMatch[1];
                    fixedUrl = `/holimpiade/${filePath}`;

                    if (fixedUrl !== joi.image) {
                        await prisma.joi.update({
                            where: { id: joi.id },
                            data: { image: fixedUrl }
                        });
                        console.log(`✅ Fixed JOI image: ${joi.titre}`);
                        totalFixed++;
                    }
                }
            }
        }

        // Fix Partner logos
        const partners = await prisma.partner.findMany({
            where: {
                logo: { not: null }
            }
        });

        console.log(`\n🤝 Processing ${partners.length} partners...\n`);

        for (const partner of partners) {
            if (partner.logo) {
                let fixedUrl = partner.logo;

                const pathMatch = fixedUrl.match(/holimpiade\/([^?]+)/);

                if (pathMatch) {
                    const filePath = pathMatch[1];
                    fixedUrl = `/holimpiade/${filePath}`;

                    if (fixedUrl !== partner.logo) {
                        await prisma.partner.update({
                            where: { id: partner.id },
                            data: { logo: fixedUrl }
                        });
                        console.log(`✅ Fixed partner logo: ${partner.name}`);
                        totalFixed++;
                    }
                }
            }
        }

        console.log(`\n✨ Migration completed! Fixed ${totalFixed} URLs.`);
        console.log(`\n📝 Note: URLs are now relative paths like "/holimpiade/videos/file.mp4"`);
        console.log(`   The frontend will automatically add the correct domain.`);

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

fixAllUrls();
