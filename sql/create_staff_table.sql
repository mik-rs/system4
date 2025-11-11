-- Create dedicated staff management table
DROP TABLE IF EXISTS staff_accounts;

CREATE TABLE staff_accounts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('staff', 'admin') DEFAULT 'staff',
    contact VARCHAR(100),
    status ENUM('active', 'inactive', 'on_leave') DEFAULT 'active',
    join_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default admin account (plain text password)
INSERT INTO staff_accounts (email, password, first_name, last_name, role, contact, status, join_date)
VALUES 
('admin@bluelife.com', 'password', 'Admin', 'User', 'admin', '09999999999', 'active', CURDATE())
ON DUPLICATE KEY UPDATE email=email;
