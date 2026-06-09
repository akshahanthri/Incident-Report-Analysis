const { pool } = require('../config/db');

// Fetch all system audit logs
exports.getAuditLogs = async (req, res, next) => {
  try {
    // Only allow Admins and Safety Officers to read audit logs
    if (req.user.role !== 'Admin' && req.user.role !== 'Safety Officer') {
      return res.status(403).json({ error: { message: 'Access denied. You do not have permission to view audit logs.' } });
    }

    const [logs] = await pool.query(`
      SELECT a.id, a.action, a.timestamp, u.name as user_name, u.email as user_email, u.role as user_role
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.timestamp DESC
      LIMIT 100
    `);

    return res.json({ logs });
  } catch (error) {
    next(error);
  }
};
