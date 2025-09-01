// Production Deployment Setup Script
// Run this script after deployment to configure production database

const { Pool } = require('pg');

async function setupProductionRoles() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    console.log('🚀 Setting up production database roles...');
    
    // Update bb's roles to SuperAdmin and Commander
    const updateResult = await pool.query(`
      UPDATE memberships 
      SET roles = $1
      WHERE user_id IN (
        SELECT id FROM users WHERE email = $2
      )
    `, ['["SuperAdmin", "Commander"]', 'jj@j.bj']);
    
    console.log(`✅ Updated ${updateResult.rowCount} user role(s)`);
    
    // Verify the update
    const verifyResult = await pool.query(`
      SELECT u.email, u.display_name, m.roles 
      FROM users u 
      JOIN memberships m ON u.id = m.user_id 
      WHERE u.email = $1
    `, ['jj@j.bj']);
    
    console.log('📋 Current roles for bb:', verifyResult.rows);
    
    console.log('✅ Production database setup complete!');
    
  } catch (error) {
    console.error('❌ Error setting up production roles:', error);
  } finally {
    await pool.end();
  }
}

// Run the setup if this script is executed directly
if (require.main === module) {
  setupProductionRoles();
}

module.exports = { setupProductionRoles };