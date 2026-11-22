/**
 * Messages Controller
 * Handles visitor contact form submissions and administrative inbox management
 */
const { query } = require('../config/db');

// In-memory fallback queue for inquiries if DB connection is transiently unreachable
const IN_MEMORY_MESSAGES = [
  {
    id: 1,
    sender_name: 'Abebe Kebede',
    sender_email: 'abebe.tech@example.com',
    subject: 'Collaboration on Enterprise Mobile App',
    message: 'Hi Yechale, I reviewed your Smart Class Scheduler project and your work with Flutter and PostgreSQL. We have an upcoming mobile and web project for a regional logistics platform and would love to discuss your availability as our Full-Stack lead.',
    is_read: false,
    reply_sent: false,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 2,
    sender_name: 'Dr. Sara Yohannes',
    sender_email: 'sara.y@healthcloud.org',
    subject: 'Consulting for Clinic EMR Database Migration',
    message: 'Hello Yechale, we are modernizing our clinic database and need an Information Systems specialist with deep experience in normalized relational database design and secure REST APIs. Please get in touch!',
    is_read: true,
    reply_sent: false,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  }
];

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * @route POST /api/messages
 * @desc Submit an inquiry via contact form (Public)
 */
const submitMessage = async (req, res, next) => {
  try {
    const { sender_name, sender_email, subject, message } = req.body;

    // Strict validation
    if (!sender_name || sender_name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid name (at least 2 characters).',
      });
    }

    if (!sender_email || !emailRegex.test(sender_email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    if (!subject || subject.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a subject (at least 3 characters).',
      });
    }

    if (!message || message.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message of at least 10 characters.',
      });
    }

    const cleanName = sender_name.trim();
    const cleanEmail = sender_email.trim().toLowerCase();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    try {
      const sql = `
        INSERT INTO messages (sender_name, sender_email, subject, message, is_read)
        VALUES ($1, $2, $3, $4, false)
        RETURNING *;
      `;
      const result = await query(sql, [cleanName, cleanEmail, cleanSubject, cleanMessage]);

      return res.status(201).json({
        success: true,
        message: 'Thank you for reaching out! Your message has been received successfully.',
        data: result.rows[0],
      });
    } catch (dbErr) {
      console.warn('⚠️ Direct DB insertion failed, recording in resilient store:', dbErr.message);

      const fallbackMsg = {
        id: Date.now(),
        sender_name: cleanName,
        sender_email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
        is_read: false,
        reply_sent: false,
        created_at: new Date().toISOString(),
      };
      IN_MEMORY_MESSAGES.unshift(fallbackMsg);

      return res.status(201).json({
        success: true,
        message: 'Thank you for reaching out! Your message has been recorded.',
        data: fallbackMsg,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @route GET /api/messages
 * @desc Get all contact inquiries (Admin only)
 */
const getMessages = async (req, res, next) => {
  try {
    const { unread_only } = req.query;

    let sql = 'SELECT * FROM messages';
    const params = [];

    if (unread_only === 'true') {
      sql += ' WHERE is_read = false';
    }

    sql += ' ORDER BY created_at DESC';

    try {
      const result = await query(sql, params);
      return res.status(200).json({
        success: true,
        count: result.rows.length,
        unread_count: result.rows.filter(m => !m.is_read).length,
        data: result.rows,
      });
    } catch (dbErr) {
      console.warn('⚠️ Messages DB query failed, using in-memory store:', dbErr.message);

      let list = IN_MEMORY_MESSAGES;
      if (unread_only === 'true') {
        list = list.filter(m => !m.is_read);
      }

      return res.status(200).json({
        success: true,
        count: list.length,
        unread_count: IN_MEMORY_MESSAGES.filter(m => !m.is_read).length,
        data: list,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @route PATCH /api/messages/:id/read
 * @desc Mark a message as read or toggle status (Admin only)
 */
const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_read } = req.body; // optional explicit value

    try {
      let sql;
      let params;

      if (is_read !== undefined) {
        sql = 'UPDATE messages SET is_read = $1 WHERE id = $2 RETURNING *';
        params = [Boolean(is_read), id];
      } else {
        sql = 'UPDATE messages SET is_read = true WHERE id = $1 RETURNING *';
        params = [id];
      }

      const result = await query(sql, params);

      if (result.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: `Message with ID ${id} not found.`,
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Message status updated.',
        data: result.rows[0],
      });
    } catch (dbErr) {
      const msg = IN_MEMORY_MESSAGES.find(m => m.id === parseInt(id, 10));
      if (msg) {
        msg.is_read = is_read !== undefined ? Boolean(is_read) : true;
        return res.status(200).json({
          success: true,
          message: 'Message status updated (memory store).',
          data: msg,
        });
      }
      return res.status(404).json({
        success: false,
        message: `Message with ID ${id} not found.`,
      });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @route DELETE /api/messages/:id
 * @desc Delete message (Admin only)
 */
const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;

    try {
      const result = await query('DELETE FROM messages WHERE id = $1 RETURNING id', [id]);

      if (result.rowCount === 0) {
        return res.status(404).json({
          success: false,
          message: `Message with ID ${id} not found.`,
        });
      }

      return res.status(200).json({
        success: true,
        message: `Message ${id} deleted successfully.`,
        id: parseInt(id, 10),
      });
    } catch (dbErr) {
      const index = IN_MEMORY_MESSAGES.findIndex(m => m.id === parseInt(id, 10));
      if (index !== -1) {
        IN_MEMORY_MESSAGES.splice(index, 1);
        return res.status(200).json({
          success: true,
          message: `Message ${id} deleted successfully.`,
          id: parseInt(id, 10),
        });
      }
      return res.status(404).json({
        success: false,
        message: `Message with ID ${id} not found.`,
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitMessage,
  getMessages,
  markAsRead,
  deleteMessage,
};
