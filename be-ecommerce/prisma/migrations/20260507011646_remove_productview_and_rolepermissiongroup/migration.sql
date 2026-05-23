/*
  Warnings:

  - You are about to drop the `ProductView` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `RolePermissionGroup` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `ProductView` DROP FOREIGN KEY `ProductView_productId_fkey`;

-- DropForeignKey
ALTER TABLE `ProductView` DROP FOREIGN KEY `ProductView_userId_fkey`;

-- DropForeignKey
ALTER TABLE `RolePermissionGroup` DROP FOREIGN KEY `RolePermissionGroup_permissionGroupId_fkey`;

-- DropForeignKey
ALTER TABLE `RolePermissionGroup` DROP FOREIGN KEY `RolePermissionGroup_roleId_fkey`;

-- DropTable
DROP TABLE `ProductView`;

-- DropTable
DROP TABLE `RolePermissionGroup`;
