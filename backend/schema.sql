-- MedVerify MySQL Database Schema

CREATE DATABASE IF NOT EXISTS medverify CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medverify;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE,
  phone VARCHAR(30) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('patient', 'pharmacist') NOT NULL DEFAULT 'patient',
  license_number VARCHAR(64) NULL,
  preferred_language VARCHAR(8) NOT NULL DEFAULT 'kn',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  clinic_name VARCHAR(160),
  image_url VARCHAR(500),
  unclear_handwriting BOOLEAN DEFAULT FALSE,
  confirmed_by_patient BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS prescription_medicines (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  prescription_id BIGINT NOT NULL,
  medicine_name VARCHAR(160) NOT NULL,
  strength VARCHAR(64) NOT NULL,
  dosage VARCHAR(80),
  dosage_form VARCHAR(64),
  frequency VARCHAR(120),
  duration VARCHAR(64),
  instructions TEXT,
  ocr_confidence DECIMAL(4,2),
  FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS medicine_scans (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  medicine_name VARCHAR(160) NOT NULL,
  strength VARCHAR(64),
  dosage_form VARCHAR(64),
  manufacturer VARCHAR(160),
  batch_number VARCHAR(80),
  expiry_date VARCHAR(32),
  barcode VARCHAR(80),
  image_url VARCHAR(500),
  scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS verification_requests (
  id VARCHAR(32) PRIMARY KEY,
  user_id BIGINT NOT NULL,
  prescription_id BIGINT,
  medicine_scan_id BIGINT,
  ai_status ENUM('match', 'mismatch', 'unable') NOT NULL,
  detected_difference TEXT,
  review_status ENUM('Pending', 'Completed') NOT NULL DEFAULT 'Pending',
  pharmacist_decision ENUM('match', 'mismatch', 'unable') NULL,
  pharmacist_comments TEXT,
  reviewed_by BIGINT NULL,
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reminders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  medicine_name VARCHAR(160) NOT NULL,
  strength VARCHAR(64),
  dosage_form VARCHAR(64),
  reminder_time TIME NOT NULL,
  start_date DATE NOT NULL,
  instructions VARCHAR(255),
  status ENUM('Scheduled', 'Taken', 'Missed', 'Upcoming') NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
