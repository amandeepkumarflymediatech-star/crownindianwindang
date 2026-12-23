CREATE DATABASE IF NOT EXISTS `crown_indian_windang`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `crown_indian_windang`;

CREATE TABLE IF NOT EXISTS `cms_site_settings` (
  `id` VARCHAR(64) PRIMARY KEY,
  `data` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_pages` (
  `slug` VARCHAR(120) PRIMARY KEY,
  `route` VARCHAR(255) NOT NULL,
  `heading` VARCHAR(255) NOT NULL,
  `is_custom` TINYINT(1) NOT NULL DEFAULT 0,
  `sort_order` INT NOT NULL DEFAULT 0,
  `data` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_menu_categories` (
  `id` VARCHAR(120) PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` TEXT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `items_json` LONGTEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_posts` (
  `id` INT PRIMARY KEY,
  `slug` VARCHAR(160) NOT NULL UNIQUE,
  `title` VARCHAR(500) NOT NULL,
  `seo_title` VARCHAR(500) NULL,
  `description` TEXT NULL,
  `published_at` VARCHAR(64) NULL,
  `modified_at` VARCHAR(64) NULL,
  `categories_json` TEXT NULL,
  `tags_json` TEXT NULL,
  `featured_image` VARCHAR(500) NULL,
  `featured_image_alt` VARCHAR(500) NULL,
  `excerpt` TEXT NULL,
  `content_html` LONGTEXT NULL,
  `published` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_media_items` (
  `id` VARCHAR(120) PRIMARY KEY,
  `kind` ENUM('offer','gallery') NOT NULL,
  `title` VARCHAR(255) NULL,
  `image` VARCHAR(500) NOT NULL,
  `alt` VARCHAR(500) NULL,
  `caption` TEXT NULL,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_seo_records` (
  `route` VARCHAR(255) PRIMARY KEY,
  `type` VARCHAR(32) NOT NULL,
  `title` VARCHAR(500) NOT NULL,
  `description` TEXT NULL,
  `canonical` VARCHAR(500) NULL,
  `robots` VARCHAR(255) NULL,
  `og_title` VARCHAR(500) NULL,
  `og_description` TEXT NULL,
  `og_image` VARCHAR(500) NULL,
  `og_type` VARCHAR(32) NULL,
  `schema_json_ld` LONGTEXT NULL,
  `updated_at` VARCHAR(64) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_inquiries` (
  `id` VARCHAR(120) PRIMARY KEY,
  `form_type` VARCHAR(32) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(64) NOT NULL,
  `preferred_date` VARCHAR(64) NULL,
  `message` TEXT NULL,
  `status` VARCHAR(32) NOT NULL DEFAULT 'new',
  `created_at` VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
