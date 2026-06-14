// ============================================
// BACKEND: src/database.ts
// ============================================
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Initialize database tables
export const initDatabase = async () => {
  const client = await pool.connect();
  try {
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        business_name VARCHAR(255),
        payment_numbers JSONB,
        lipa_number VARCHAR(100),
        address TEXT,
        city VARCHAR(100),
        region VARCHAR(100),
        street VARCHAR(100),
        bio TEXT,
        services TEXT,
        personal_details JSONB,
        social_verified BOOLEAN DEFAULT false,
        qr_code TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create verification_logs table
    await client.query(`
      CREATE TABLE IF NOT EXISTS verification_logs (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES users(id),
        whatsapp_verified BOOLEAN DEFAULT false,
        facebook_verified BOOLEAN DEFAULT false,
        instagram_verified BOOLEAN DEFAULT false,
        youtube_verified BOOLEAN DEFAULT false,
        verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
  } finally {
    client.release();
  }
};

export default pool;
