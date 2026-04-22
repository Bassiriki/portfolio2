import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkUrls() {
    console.log('🔍 Checking URLs in database...\n');

    try {
        // Check CourseContent
        const contents = await prisma.courseContent.findMany({
            where: {
                OR: [
                    { videoUrl: { not: null } },
                    { thumbnail: { not: null } }
                ]
            },
            select: {
                id: true,
                titre: true,
                videoUrl: true,
                thumbnail: true,
                type: true
            },
            take: 10
        });

        console.log(`📄 Found ${contents.length} contents with media:\n`);

        contents.forEach((content, index) => {
            console.log(`${index + 1}. ${content.titre} (${content.type})`);
            if (content.videoUrl) {
                console.log(`   Video: ${content.videoUrl.substring(0, 100)}...`);
                if (content.videoUrl.includes('X-Amz')) {
                    console.log(`   ⚠️  SIGNED URL (will expire!)`);
                } else if (content.videoUrl.startsWith('http')) {
                    console.log(`   ✅ Permanent URL`);
                } else {
                    console.log(`   ℹ️  Relative path: ${content.videoUrl}`);
                }
            }
            if (content.thumbnail) {
                console.log(`   Thumb: ${content.thumbnail.substring(0, 80)}...`);
            }
            console.log('');
        });

        // Check Courses
        const courses = await prisma.cours.findMany({
            where: {
                OR: [
                    { image: { not: null } },
                    { photo: { not: null } }
                ]
            },
            select: {
                id: true,
                titre: true,
                image: true,
                photo: true
            },
            take: 5
        });

        console.log(`\n📚 Found ${courses.length} courses with images:\n`);

        courses.forEach((course, index) => {
            console.log(`${index + 1}. ${course.titre}`);
            if (course.image) {
                console.log(`   Image: ${course.image.substring(0, 100)}...`);
                if (course.image.includes('X-Amz')) {
                    console.log(`   ⚠️  SIGNED URL (will expire!)`);
                } else if (course.image.startsWith('http')) {
                    console.log(`   ✅ Permanent URL`);
                } else {
                    console.log(`   ℹ️  Relative path`);
                }
            }
            console.log('');
        });

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkUrls();
