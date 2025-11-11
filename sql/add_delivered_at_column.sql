-- Add delivered_at column to track when orders are completed
ALTER TABLE orders 
ADD COLUMN delivered_at TIMESTAMP NULL DEFAULT NULL AFTER updated_at;

-- Update existing delivered orders to set their delivered_at to updated_at
UPDATE orders 
SET delivered_at = updated_at 
WHERE status = 'delivered' AND delivered_at IS NULL;
