CREATE DATABASE IF NOT EXISTS `suporte_trabalhos`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `suporte_trabalhos`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(200) NOT NULL,
  `phone` VARCHAR(32) NULL,
  `password_hash` VARCHAR(255) NULL,
  `role` ENUM('client', 'admin') NOT NULL DEFAULT 'client',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `clients` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(200) NOT NULL,
  `phone` VARCHAR(32) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_clients_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `services` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `category` ENUM('digital', 'assistencia', 'dados') NOT NULL,
  `description` TEXT NOT NULL,
  `problem` TEXT NOT NULL,
  `benefits_json` JSON NOT NULL,
  `audience` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_services_category_sort` (`category`, `sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `price_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(160) NOT NULL,
  `area` ENUM('Assistência', 'Desenvolvimento', 'Dados') NOT NULL,
  `public_group` VARCHAR(100) NOT NULL,
  `value_eur` DECIMAL(10, 2) NULL,
  `qualifier` ENUM('desde', 'sob orçamento', 'fixo') NOT NULL DEFAULT 'desde',
  `unit` VARCHAR(60) NOT NULL DEFAULT 'serviço',
  `show_public` TINYINT(1) NOT NULL DEFAULT 1,
  `sort_order` INT NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_price_items_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `portfolio_projects` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `category` VARCHAR(160) NOT NULL,
  `description` TEXT NOT NULL,
  `status` ENUM('Protótipo', 'Em desenvolvimento', 'Concluído') NOT NULL,
  `tech_json` JSON NOT NULL,
  `demo_type` ENUM('stock', 'calendar', 'website') NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `service_requests` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(20) NOT NULL,
  `client_user_id` INT UNSIGNED NULL,
  `client_id` INT UNSIGNED NULL,
  `client_name` VARCHAR(120) NOT NULL,
  `client_email` VARCHAR(200) NOT NULL,
  `client_phone` VARCHAR(32) NULL,
  `service_id` VARCHAR(64) NULL,
  `service_name` VARCHAR(160) NOT NULL,
  `category` ENUM('digital', 'assistencia', 'dados') NOT NULL DEFAULT 'digital',
  `is_contact_only` TINYINT(1) NOT NULL DEFAULT 0,
  `estimated_budget` DECIMAL(10, 2) NULL,
  `budget_currency` CHAR(3) NOT NULL DEFAULT 'MZN',
  `status` ENUM('pendente', 'em_analise', 'em_atendimento', 'aguardando_cliente', 'concluido', 'cancelado') NOT NULL DEFAULT 'pendente',
  `quoted_amount` DECIMAL(10, 2) NULL,
  `quote_notes` TEXT NULL,
  `attachment_name` VARCHAR(255) NULL,
  `attachment_path` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_service_requests_code` (`code`),
  KEY `idx_requests_client_user` (`client_user_id`),
  KEY `idx_requests_client_id` (`client_id`),
  KEY `idx_requests_client_email` (`client_email`),
  KEY `idx_requests_status` (`status`),
  CONSTRAINT `fk_requests_user` FOREIGN KEY (`client_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_requests_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `request_status_history` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id` INT UNSIGNED NOT NULL,
  `previous_status` VARCHAR(32) NULL,
  `new_status` VARCHAR(32) NOT NULL,
  `admin_user_id` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_request_status_history` (`request_id`, `created_at`, `id`),
  CONSTRAINT `fk_request_status_history_request` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_request_status_history_admin` FOREIGN KEY (`admin_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `request_internal_notes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id` INT UNSIGNED NOT NULL,
  `admin_user_id` INT UNSIGNED NULL,
  `body` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_request_internal_notes` (`request_id`, `created_at`, `id`),
  CONSTRAINT `fk_request_internal_notes_request` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_request_internal_notes_admin` FOREIGN KEY (`admin_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `request_messages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `request_id` INT UNSIGNED NOT NULL,
  `sender_user_id` INT UNSIGNED NULL,
  `sender_role` ENUM('client', 'admin') NOT NULL,
  `sender_name` VARCHAR(120) NOT NULL,
  `body` TEXT NOT NULL,
  `quoted_amount_snapshot` DECIMAL(10, 2) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_messages_request` (`request_id`),
  CONSTRAINT `fk_messages_request` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_messages_user` FOREIGN KEY (`sender_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `audience_role` ENUM('client', 'admin') NOT NULL,
  `request_id` INT UNSIGNED NULL,
  `title` VARCHAR(180) NOT NULL,
  `body` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user_role` (`audience_role`, `user_id`, `is_read`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notifications_request` FOREIGN KEY (`request_id`) REFERENCES `service_requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `demo_stock_products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(32) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `category` VARCHAR(80) NOT NULL,
  `stock` INT NOT NULL DEFAULT 0,
  `price` DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_demo_stock_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `demo_appointments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `day_num` INT NOT NULL,
  `time_slot` VARCHAR(10) NOT NULL,
  `title` VARCHAR(120) NOT NULL,
  `client_name` VARCHAR(120) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_demo_appointment_slot` (`day_num`, `time_slot`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `demo_flower_orders` (
  `id` VARCHAR(24) NOT NULL,
  `client_name` VARCHAR(120) NOT NULL,
  `item` VARCHAR(160) NOT NULL,
  `date_label` VARCHAR(60) NOT NULL,
  `status` ENUM('Em preparação', 'A entregar', 'Entregue') NOT NULL DEFAULT 'Em preparação',
  `price` DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
