-- Migration: Coursera Hierarchical Structure
-- This migration transforms the flat course structure to a hierarchical one
-- It preserves all existing data

-- Step 1: Create new tables

-- CourseModule table
CREATE TABLE IF NOT EXISTS `CourseModule` (
  `id` VARCHAR(191) NOT NULL,
  `titre` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `order` INTEGER NOT NULL DEFAULT 0,
  `coursId` VARCHAR(191) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `CourseModule_coursId_idx`(`coursId`),
  CONSTRAINT `CourseModule_coursId_fkey` FOREIGN KEY (`coursId`) REFERENCES `Cours`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ModuleContent table
CREATE TABLE IF NOT EXISTS `ModuleContent` (
  `id` VARCHAR(191) NOT NULL,
  `titre` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `type` ENUM('VIDEO', 'TEXT', 'ARTICLE', 'VIDEO_LINK') NOT NULL DEFAULT 'VIDEO',
  `order` INTEGER NOT NULL DEFAULT 0,
  `content` TEXT NULL,
  `videoUrl` VARCHAR(191) NULL,
  `articleUrl` VARCHAR(191) NULL,
  `moduleId` VARCHAR(191) NOT NULL,
  `parentId` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `ModuleContent_moduleId_idx`(`moduleId`),
  INDEX `ModuleContent_parentId_idx`(`parentId`),
  CONSTRAINT `ModuleContent_moduleId_fkey` FOREIGN KEY (`moduleId`) REFERENCES `CourseModule`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ModuleContent_parentId_fkey` FOREIGN KEY (`parentId`) REFERENCES `ModuleContent`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ContentCompletion table
CREATE TABLE IF NOT EXISTS `ContentCompletion` (
  `id` VARCHAR(191) NOT NULL,
  `userId` VARCHAR(191) NOT NULL,
  `contentId` VARCHAR(191) NOT NULL,
  `completed` BOOLEAN NOT NULL DEFAULT false,
  `completedAt` DATETIME(3) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `ContentCompletion_userId_contentId_key`(`userId`, `contentId`),
  INDEX `ContentCompletion_userId_idx`(`userId`),
  INDEX `ContentCompletion_contentId_idx`(`contentId`),
  CONSTRAINT `ContentCompletion_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ContentCompletion_contentId_fkey` FOREIGN KEY (`contentId`) REFERENCES `ModuleContent`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Step 2: Add new fields to UserCours
ALTER TABLE `UserCours` 
  ADD COLUMN IF NOT EXISTS `completionPercentage` INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS `allContentsCompleted` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS `quizCompleted` BOOLEAN NOT NULL DEFAULT false;

-- Step 3: Migrate existing course data
-- For each existing course, create a default module and migrate content

-- This will be done via the TypeScript migration script (migrate_to_hierarchical.ts)
-- because it requires complex logic and data transformation

-- Step 4: After migration, we can optionally drop old columns from Cours
-- (Commented out for safety - uncomment after verifying migration)
-- ALTER TABLE `Cours` DROP COLUMN `type`;
-- ALTER TABLE `Cours` DROP COLUMN `content`;
-- ALTER TABLE `Cours` DROP COLUMN `videoUrl`;

-- Step 5: Drop old enum (after columns are dropped)
-- DROP TYPE IF EXISTS `CourseType`;
