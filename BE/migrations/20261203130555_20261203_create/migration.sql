-- CreateTable
CREATE TABLE `product` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_category` INTEGER NOT NULL,
    `id_brand` INTEGER NOT NULL,
    `id_user` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `image` VARCHAR(191) NOT NULL,
    `web_id` VARCHAR(191) NULL,
    `price` INTEGER NOT NULL,
    `status` TINYINT NOT NULL DEFAULT 0,
    `sale` INTEGER NULL DEFAULT 0,
    `condition` VARCHAR(191) NULL,
    `detail` TEXT NOT NULL,
    `company_profile` VARCHAR(191) NOT NULL DEFAULT '0',
    `highlight` TINYINT NOT NULL DEFAULT 0,
    `active` TINYINT NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP(0) NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NULL,
    `qty` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `category` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `brand` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `comment_isd_blog_fkey` ON `comment`(`id_blog`);

-- AddForeignKey
ALTER TABLE `comment` ADD CONSTRAINT `comment_id_blog_fkey` FOREIGN KEY (`id_blog`) REFERENCES `Blog`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product` ADD CONSTRAINT `product_id_category_fkey` FOREIGN KEY (`id_category`) REFERENCES `category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `product` ADD CONSTRAINT `product_id_brand_fkey` FOREIGN KEY (`id_brand`) REFERENCES `brand`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
