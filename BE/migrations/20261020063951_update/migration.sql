/*
  Warnings:

  - You are about to drop the column `created_at` on the `blog` table. All the data in the column will be lost.
  - You are about to drop the column `id_auth` on the `blog` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `blog` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `blog` DROP COLUMN `created_at`,
    DROP COLUMN `id_auth`,
    DROP COLUMN `updated_at`;
