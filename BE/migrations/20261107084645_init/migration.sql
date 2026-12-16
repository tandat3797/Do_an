-- CreateTable
CREATE TABLE `Comment` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_blog` INTEGER NOT NULL,
    `id_user` INTEGER NOT NULL,
    `name_user` VARCHAR(191) NOT NULL,
    `level` INTEGER NOT NULL,
    `comment` VARCHAR(191) NOT NULL,
    `image_user` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NULL,
    `update_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
