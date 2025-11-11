-- Fix admin password to plain text
-- Run this in phpMyAdmin if you already created the table

UPDATE staff_accounts 
SET password = 'password' 
WHERE email = 'admin@bluelife.com';

-- Optional: Fix any existing staff passwords to plain text if needed
-- You can manually update them through Staff Management page
