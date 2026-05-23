/*
  Warnings:

  - You are about to drop the column `expires_at` on the `Order` table. All the data in the column will be lost.
  - Made the column `receiver_name` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `receiver_email` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `receiver_phone` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `receiver_address` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `receiver_note` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `total_price` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `shipping_fee` on table `Order` required. This step will fail if there are existing NULL values in that column.
  - Made the column `point_discount_amount` on table `Order` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `Order` DROP COLUMN `expires_at`,
    MODIFY `receiver_name` VARCHAR(191) NOT NULL,
    MODIFY `receiver_email` VARCHAR(191) NOT NULL,
    MODIFY `receiver_phone` VARCHAR(191) NOT NULL,
    MODIFY `receiver_address` VARCHAR(191) NOT NULL,
    MODIFY `receiver_note` VARCHAR(191) NOT NULL,
    MODIFY `total_price` DECIMAL(12, 2) NOT NULL,
    MODIFY `shipping_fee` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    MODIFY `point_discount_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0;
