/*
  Warnings:

  - You are about to drop the `Account` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `Account` DROP FOREIGN KEY `Account_roleId_fkey`;

-- DropForeignKey
ALTER TABLE `Payment` DROP FOREIGN KEY `Payment_collectedByAdminId_fkey`;

-- DropForeignKey
ALTER TABLE `Refund` DROP FOREIGN KEY `Refund_processedByAdminId_fkey`;

-- DropForeignKey
ALTER TABLE `Review` DROP FOREIGN KEY `Review_approved_by_fkey`;

-- DropForeignKey
ALTER TABLE `Review` DROP FOREIGN KEY `Review_shopRepliedBy_fkey`;

-- DropIndex
DROP INDEX `Payment_collectedByAdminId_fkey` ON `Payment`;

-- DropIndex
DROP INDEX `Refund_processedByAdminId_fkey` ON `Refund`;

-- DropIndex
DROP INDEX `Review_approved_by_fkey` ON `Review`;

-- DropIndex
DROP INDEX `Review_shopRepliedBy_fkey` ON `Review`;

-- AlterTable
ALTER TABLE `User` ADD COLUMN `roleId` INTEGER NULL,
    MODIFY `avatar` VARCHAR(191) NULL DEFAULT '';

-- DropTable
DROP TABLE `Account`;

-- CreateIndex
CREATE INDEX `User_roleId_idx` ON `User`(`roleId`);

-- CreateIndex
CREATE INDEX `User_email_idx` ON `User`(`email`);

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `Role`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Refund` ADD CONSTRAINT `Refund_processedByAdminId_fkey` FOREIGN KEY (`processedByAdminId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_shopRepliedBy_fkey` FOREIGN KEY (`shopRepliedBy`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_approved_by_fkey` FOREIGN KEY (`approved_by`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_collectedByAdminId_fkey` FOREIGN KEY (`collectedByAdminId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
