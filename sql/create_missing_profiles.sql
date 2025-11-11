-- Migration script to create user_profiles records for existing users who don't have them
-- This handles users who signed up before the profile creation was automated

-- Create user_profiles records for all userinfo entries that don't have a profile
INSERT INTO user_profiles (user_id, first_name, last_name, address)
SELECT u.id, NULL, NULL, NULL
FROM userinfo u
LEFT JOIN user_profiles p ON u.id = p.user_id
WHERE p.user_id IS NULL;

-- Verify the migration
SELECT 
    u.id,
    u.email,
    u.role,
    CASE WHEN p.user_id IS NOT NULL THEN 'Has Profile' ELSE 'Missing Profile' END as profile_status
FROM userinfo u
LEFT JOIN user_profiles p ON u.id = p.user_id
ORDER BY u.id;
