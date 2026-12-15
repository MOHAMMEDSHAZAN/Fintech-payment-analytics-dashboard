-- =============================================================================
-- FinTech Payment Analytics System
-- Script: 02_create_tables.sql
-- Description: DDL script creating tables, constraints, foreign keys, and indexes
-- Target RDBMS: MySQL 8.0+
-- =============================================================================

USE payment_analytics_db;

-- -----------------------------------------------------------------------------
-- 1. Drop existing tables if re-initializing (child table first)
-- -----------------------------------------------------------------------------
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS merchants;
DROP TABLE IF EXISTS customers;

-- -----------------------------------------------------------------------------
-- 2. Customers Table
-- -----------------------------------------------------------------------------
CREATE TABLE customers (
    customer_id INT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    city VARCHAR(50),
    signup_date DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. Merchants Table
-- -----------------------------------------------------------------------------
CREATE TABLE merchants (
    merchant_id INT PRIMARY KEY,
    merchant_name VARCHAR(100) NOT NULL,
    merchant_category VARCHAR(50) NOT NULL,
    city VARCHAR(50)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. Transactions Table
-- -----------------------------------------------------------------------------
CREATE TABLE transactions (
    transaction_id INT PRIMARY KEY,
    customer_id INT NOT NULL,
    merchant_id INT NOT NULL,
    transaction_date DATETIME NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    transaction_status VARCHAR(30) NOT NULL,
    failure_reason VARCHAR(100) DEFAULT NULL,
    CONSTRAINT fk_transactions_customer 
        FOREIGN KEY (customer_id) REFERENCES customers(customer_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_transactions_merchant 
        FOREIGN KEY (merchant_id) REFERENCES merchants(merchant_id) 
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_transaction_amount 
        CHECK (amount > 0),
    CONSTRAINT chk_transaction_status 
        CHECK (transaction_status IN ('Success', 'Failed')),
    CONSTRAINT chk_payment_method 
        CHECK (payment_method IN ('UPI', 'Credit Card', 'Debit Card', 'Net Banking'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. Performance Indexes
-- -----------------------------------------------------------------------------
-- Index on transaction_date for time-series aggregation and date filters
CREATE INDEX idx_transactions_date ON transactions(transaction_date);

-- Index on customer_id for customer spend analysis & foreign key joins
CREATE INDEX idx_transactions_customer ON transactions(customer_id);

-- Index on merchant_id for merchant settlement & revenue aggregation
CREATE INDEX idx_transactions_merchant ON transactions(merchant_id);

-- Index on payment_method for payment mode analytics
CREATE INDEX idx_transactions_method ON transactions(payment_method);

-- Index on transaction_status for success / failure filtering
CREATE INDEX idx_transactions_status ON transactions(transaction_status);

-- Composite index for status-filtered temporal queries
CREATE INDEX idx_transactions_status_date ON transactions(transaction_status, transaction_date);

-- Composite index for payment method success rate analytics
CREATE INDEX idx_transactions_method_status ON transactions(payment_method, transaction_status);

-- Customer city index
CREATE INDEX idx_customers_city ON customers(city);

-- Merchant category index
CREATE INDEX idx_merchants_category ON merchants(merchant_category);
