-- Production Database Role Setup Script
-- Run this after deployment to ensure user roles are correctly configured

-- Update bb's roles to SuperAdmin and Commander
UPDATE memberships 
SET roles = '["SuperAdmin", "Commander"]'
WHERE user_id IN (
  SELECT id FROM users WHERE email = 'jj@j.bj'
);

-- Verify the update
SELECT u.email, u.display_name, m.roles 
FROM users u 
JOIN memberships m ON u.id = m.user_id 
WHERE u.email = 'jj@j.bj';

-- Additional: Ensure other critical admin users have proper roles
-- Add more users here as needed for your production environment