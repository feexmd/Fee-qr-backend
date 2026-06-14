// ============================================
// BACKEND: src/routes/qr.ts
// ============================================
import { Router, Request, Response } from 'express';
import QRCode from 'qrcode';
import pool from '../database';

const router = Router();

// Generate QR code for user
router.post('/generate/:userId', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    const { userId } = req.params;
    
    // Get user data
    const userResult = await client.query('SELECT * FROM users WHERE id = $1', [userId]);
    
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Check if social verification is done
    if (!user.social_verified) {
      return res.status(403).json({ error: 'Social media verification required' });
    }

    // Prepare QR data
    const qrData = {
      user_id: user.id,
      full_name: user.full_name,
      business_name: user.business_name,
      payment_numbers: user.payment_numbers,
      lipa_number: user.lipa_number,
      address: user.address,
      city: user.city,
      region: user.region,
      street: user.street,
      bio: user.bio,
      services: user.services,
      personal_details: user.personal_details,
      qr_generated_at: new Date().toISOString(),
      platform: "FEE QR ONLINE",
      developer: "Fredi Elibarick Ezra",
      country: "Tanzania",
      contact: "+255752593977"
    };

    // Generate QR code as base64
    const qrCodeBase64 = await QRCode.toDataURL(JSON.stringify(qrData, null, 2), {
      errorCorrectionLevel: 'H',
      margin: 2,
      width: 500
    });

    // Save QR code URL to database
    await client.query(
      `UPDATE users SET qr_code = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
      [qrCodeBase64, userId]
    );

    res.json({ 
      success: true, 
      qr_code: qrCodeBase64,
      data: qrData
    });
  } catch (error) {
    console.error('QR generation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

export default router;
