/**
 * Authentication Controller
 * Handles Admin authentication, JWT token issuance, and session verification
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_yechale_portfolio_2026_change_in_production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * @route POST /api/auth/login
 * @desc Authenticate Admin and return JWT token
 */
const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Basic input validation
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.',
      });
    }

    // Look up admin in database
    const result = await query(
      'SELECT id, username, password_hash, email FROM admins WHERE username = $1',
      [username.trim()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    const admin = result.rows[0];

    // Compare bcrypt hash
    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    // Sign JWT Token
    const payload = {
      id: admin.id,
      username: admin.username,
      email: admin.email,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.status(200).json({
      success: true,
      message: 'Authentication successful.',
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route GET /api/auth/verify
 * @desc Verify current JWT token validity
 */
const verify = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Token is valid.',
    admin: req.user,
  });
};

module.exports = {
  login,
  verify,
};
