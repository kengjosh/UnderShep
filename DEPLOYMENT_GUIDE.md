# Production Deployment with Database Sync

## Problem
The deployed site shows different user roles than the development environment because production and development use separate databases.

## Solution
After deployment, run the database setup script to ensure your user roles are correctly configured in production.

## Steps

### 1. Deploy Your Application
Deploy your app to production using Replit's deployment feature.

### 2. Sync Database Roles
After deployment, you have two options to sync your user roles:

#### Option A: Run the JavaScript Setup Script
```bash
node scripts/deploy-setup.js
```

#### Option B: Run SQL Commands Directly
Connect to your production database and run:
```sql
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
```

### 3. Verify Your Roles
After running the setup:
1. Log out of the deployed site
2. Log back in
3. Check that you now have SuperAdmin and Commander access

## Important Notes
- Always run the database sync AFTER deployment
- The development environment and production environment use separate databases
- This process needs to be repeated for each new deployment if roles change
- Make sure your production DATABASE_URL environment variable is correctly set

## Files Created
- `scripts/deploy-setup.js` - Automated role setup script
- `scripts/setup-production-roles.sql` - SQL commands for manual setup