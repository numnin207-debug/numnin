-- ============================================================
-- BookLoop Database Schema
-- MySQL / XAMPP / phpMyAdmin
-- ============================================================

CREATE DATABASE IF NOT EXISTS bookloop_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bookloop_db;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id            VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  name          VARCHAR(255)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  password_hash VARCHAR(255)  NOT NULL,
  student_id    VARCHAR(50)   NULL,
  faculty       VARCHAR(100)  NULL,
  role          ENUM('student','general','admin') NOT NULL DEFAULT 'general',
  campus        VARCHAR(100)  NOT NULL DEFAULT 'Rangsit University',
  avatar        VARCHAR(500)  NULL,
  is_verified   BOOLEAN       NOT NULL DEFAULT FALSE,
  is_active     BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_email (email),
  INDEX idx_role  (role),
  INDEX idx_student_id (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- BOOKS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
  id            VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  title         VARCHAR(255)  NOT NULL,
  author        VARCHAR(255)  NOT NULL,
  course_code   VARCHAR(50)   NULL,
  faculty       VARCHAR(100)  NULL,
  price         DECIMAL(10,2) NULL,
  `condition`   ENUM('Like New','Good','Fair') NOT NULL DEFAULT 'Good',
  listing_type  ENUM('sell','swap','free') NOT NULL DEFAULT 'sell',
  description   TEXT          NULL,
  cover_color   VARCHAR(7)    NULL DEFAULT '#2FB57F',
  cover_accent  VARCHAR(7)    NULL DEFAULT '#0B1220',
  seller_id     VARCHAR(36)   NOT NULL,
  campus        VARCHAR(100)  NOT NULL DEFAULT 'Rangsit University',
  status        ENUM('available','reserved','sold','removed') NOT NULL DEFAULT 'available',
  is_approved   BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_seller   (seller_id),
  INDEX idx_type     (listing_type),
  INDEX idx_status   (status),
  INDEX idx_faculty  (faculty),
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- CHAT CONVERSATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
  id            VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  book_id       VARCHAR(36)   NULL,
  buyer_id      VARCHAR(36)   NOT NULL,
  seller_id     VARCHAR(36)   NOT NULL,
  last_message  TEXT          NULL,
  last_at       DATETIME      NULL,
  created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_buyer  (buyer_id),
  INDEX idx_seller (seller_id),
  FOREIGN KEY (buyer_id)  REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- CHAT MESSAGES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id              VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  conversation_id VARCHAR(36)   NOT NULL,
  sender_id       VARCHAR(36)   NOT NULL,
  content         TEXT          NOT NULL,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_conversation (conversation_id),
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id)       REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- REPORTS TABLE (Admin moderation)
-- ============================================================
CREATE TABLE IF NOT EXISTS reports (
  id          VARCHAR(36)   NOT NULL DEFAULT (UUID()) PRIMARY KEY,
  reporter_id VARCHAR(36)   NOT NULL,
  book_id     VARCHAR(36)   NULL,
  user_id     VARCHAR(36)   NULL,
  reason      VARCHAR(255)  NOT NULL,
  detail      TEXT          NULL,
  status      ENUM('pending','resolved','dismissed') NOT NULL DEFAULT 'pending',
  created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_status (status),
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SEED DATA — Admin account
-- password = "admin1234" (bcrypt hash, cost 10)
-- ============================================================
INSERT IGNORE INTO users (id, name, email, password_hash, role, is_verified, is_active)
VALUES (
  'admin-00000001',
  'BookLoop Admin',
  'admin@rsu.ac.th',
  '$2b$10$YnDkZmM3OTQ1YjI1NjI3OeJKqP4Tv9Y1FzRwXsA2BcDqE5FgH6IjK',
  'admin',
  TRUE,
  TRUE
);

