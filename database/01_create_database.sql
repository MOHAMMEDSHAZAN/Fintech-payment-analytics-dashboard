-- =============================================================================
-- FinTech Payment Analytics System
-- Script: 01_create_database.sql
-- Description: Creates the payment_analytics_db database if it does not exist
-- Target RDBMS: MySQL 8.0+
-- =============================================================================

CREATE DATABASE IF NOT EXISTS payment_analytics_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE payment_analytics_db;
