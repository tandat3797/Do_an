/*
  Warnings:

  - You are about to drop the column `update_at` on the `comment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `comment` DROP COLUMN `update_at`,
    ADD COLUMN `updated_at` TIMESTAMP(0) NULL,
    MODIFY `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0);
