-- Add 'rejected' status to orders table
ALTER TABLE orders 
MODIFY COLUMN status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'rejected') DEFAULT 'pending';
