// ============================================
// BACKEND: src/routes/users.ts
// ============================================
import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database';
import { CreateUserDTO } from '../models/User';

const router = Router();

// Create new user
router.post('/register', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const userData: CreateUserDTO = req.body;
    const userId = uuidv4();

    // Validate required fields
    if (!userData.full_name) {
      return res.status(400).json({ error: 'Full name is required' });
    }

    // Insert user
    await client.query(
      `INSERT INTO users (id, full_name, business_name, payment_numbers, lipa_number, 
        address, city, region, street, bio, services, personal_details, social_verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        userId,
        userData.full_name,
        userData.business_name || null,
        userData.payment_numbers ? JSON.stringify(userData.payment_numbers) : null,
        userData.lipa_number || null,
        userData.address || null,
        userData.city || null,
        userData.region || null,
        userData.street || null,
        userData.bio || null,
        userData.services || null,
        userData.personal_details ? JSON.stringify(userData.personal_details) : null,
        false
      ]
    );

    res.status(201).json({ 
      success: true, 
      userId,
      message: 'User registered successfully. Please complete social verification.'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// Verify social media accounts
router.post('/verify/:userId', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { userId } = req.params;
    const { whatsapp, facebook, instagram, youtube } = req.body;

    // Insert verification log
    await client.query(
      `INSERT INTO verification_logs (user_id, whatsapp_verified, facebook_verified, instagram_verified, youtube_verified)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, whatsapp || false, facebook || false, instagram || false, youtube || false]
    );

    // Update user verification status
    await client.query(
      `UPDATE users SET social_verified = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [userId]
    );

    res.json({ 
      success: true, 
      message: 'Social accounts verified successfully!' 
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// Get user data
router.get('/:userId', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { userId } = req.params;
    const result = await client.query('SELECT * FROM users WHERE id = $1', [userId]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

export default router;
