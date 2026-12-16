/*
  Warnings:

  - You are about to alter the column `id_blog` on the `comment` table. The data in that column could be lost. The data in that column will be cast from `Int` to `UnsignedBigInt`.
  - You are about to alter the column `id_user` on the `comment` table. The data in that column could be lost. The data in that column will be cast from `Int` to `UnsignedBigInt`.

*/
-- AlterTable
ALTER TABLE `comment` MODIFY `id_blog` BIGINT UNSIGNED NOT NULL,
    MODIFY `id_user` BIGINT UNSIGNED NOT NULL,
    MODIFY `level` INTEGER NOT NULL DEFAULT 0;
