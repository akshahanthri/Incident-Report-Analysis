-- MySQL Database Schema for Incident Report Analyzer

CREATE DATABASE IF NOT EXISTS `incident_report_analyzer`;
USE `incident_report_analyzer`;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('Admin', 'Safety Officer', 'Analyst') NOT NULL DEFAULT 'Analyst',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Incidents Table
CREATE TABLE IF NOT EXISTS `incidents` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `incident_date` DATE NOT NULL,
  `location` VARCHAR(255) NOT NULL,
  `department` VARCHAR(100) NOT NULL,
  `category` ENUM('Accident', 'Near Miss', 'Injury', 'Equipment Failure', 'Environmental Incident', 'Fire Incident') NOT NULL,
  `description` TEXT NOT NULL,
  `created_by` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_incident_date` (`incident_date`),
  INDEX `idx_department` (`department`),
  INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Analyses Table
CREATE TABLE IF NOT EXISTS `analyses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `incident_id` INT NOT NULL UNIQUE,
  `model_used` VARCHAR(50) NOT NULL,
  `executive_summary` TEXT NOT NULL,
  `root_causes` JSON NOT NULL,
  `contributing_factors` JSON NOT NULL,
  `corrective_actions` JSON NOT NULL,
  `preventive_measures` JSON NOT NULL,
  `recommendations` JSON NOT NULL,
  `risk_level` ENUM('Low', 'Medium', 'High', 'Critical') NOT NULL DEFAULT 'Low',
  `reasoning_trace` JSON,
  `evidence_extractions` JSON,
  `confidence_scores` JSON,
  `safety_score` INT,
  `risk_explanation` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`incident_id`) REFERENCES `incidents`(`id`) ON DELETE CASCADE,
  INDEX `idx_risk_level` (`risk_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Settings Table (Single row configuration)
CREATE TABLE IF NOT EXISTS `settings` (
  `id` INT PRIMARY KEY DEFAULT 1,
  `gemini_api_key` TEXT,
  `grok_api_key` TEXT,
  `ollama_endpoint` VARCHAR(255) DEFAULT 'http://localhost:11434',
  `active_model` ENUM('Gemini', 'Grok', 'Ollama') DEFAULT 'Gemini',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `const_single_row` CHECK (`id` = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Audit Logs Table
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT,
  `action` VARCHAR(255) NOT NULL,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  INDEX `idx_timestamp` (`timestamp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default single-row settings if not already present
INSERT IGNORE INTO `settings` (`id`, `gemini_api_key`, `grok_api_key`, `ollama_endpoint`, `active_model`) 
VALUES (1, NULL, NULL, 'http://localhost:11434', 'Gemini');
