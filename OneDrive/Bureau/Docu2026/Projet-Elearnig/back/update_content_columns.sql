-- Script SQL pour mettre à jour les colonnes CourseContent
-- Exécutez ce script directement dans votre base de données MySQL

USE `holimpiade`;

-- Modifier les colonnes pour accepter des URLs plus longues
ALTER TABLE `CourseContent` 
  MODIFY COLUMN `videoUrl` TEXT NULL,
  MODIFY COLUMN `articleUrl` TEXT NULL,
  MODIFY COLUMN `thumbnail` TEXT NULL;

-- Vérifier les modifications
DESCRIBE `CourseContent`;
