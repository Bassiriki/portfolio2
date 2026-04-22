import minioClient from '../config/minioClient';

export class MinioService {
    private static bucketName = 'holimpiade';

    static async initBucket() {
        try {
            const exists = await minioClient.bucketExists(this.bucketName);
            if (!exists) {
                await minioClient.makeBucket(this.bucketName, 'us-east-1');
                console.log(`Bucket '${this.bucketName}' created successfully.`);

                // Set public read policy for the bucket
                const publicPolicy = {
                    Version: '2012-10-17',
                    Statement: [
                        {
                            Effect: 'Allow',
                            Principal: { AWS: ['*'] },
                            Action: ['s3:GetObject'],
                            Resource: [`arn:aws:s3:::${this.bucketName}/*`]
                        }
                    ]
                };

                await minioClient.setBucketPolicy(
                    this.bucketName,
                    JSON.stringify(publicPolicy)
                );
                console.log(`Bucket '${this.bucketName}' is now publicly readable.`);
            }
        } catch (error) {
            console.error('Error initializing MinIO bucket:', error);
        }
    }

    static async uploadFile(file: Express.Multer.File, folder: string = 'others') {
        await this.initBucket();

        const fileName = `${folder}/${Date.now()}-${file.originalname}`;

        await minioClient.putObject(
            this.bucketName,
            fileName,
            file.buffer,
        );

        return fileName;
    }

    static async getFileUrl(fileName: string) {
        // Return relative path - frontend will add the correct domain
        // This works for both local and production
        return `/${this.bucketName}/${fileName}`;
    }

    static async deleteFile(fileName: string) {
        await minioClient.removeObject(this.bucketName, fileName);
    }
}
