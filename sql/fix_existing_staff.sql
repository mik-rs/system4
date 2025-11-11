-- Fix existing staff passwords to plain text
-- Run this in phpMyAdmin to fix the hashed passwords

-- Fix the admin account
UPDATE staff_accounts 
SET password = 'password' 
WHERE email = 'admin@bluelife.com';

-- Fix sicatrellian123@gmail.com account (set password to 1234)
UPDATE staff_accounts 
SET password = '1234' 
WHERE email = 'sicatrellian123@gmail.com';

-- If you have other staff with hashed passwords, update them manually:
-- UPDATE staff_accounts SET password = 'YOUR_PLAIN_PASSWORD' WHERE email = 'staff@email.com';

SELECT * FROM staff_accounts;
