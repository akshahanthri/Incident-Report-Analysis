const { pool } = require('../config/db');

// Get combined dashboard statistics & metrics
exports.getDashboardStats = async (req, res, next) => {
  try {
    // 1. Total Incidents
    const [[{ total_reports }]] = await pool.query('SELECT COUNT(*) as total_reports FROM incidents');

    // 2. Analyzed Incidents
    const [[{ analyzed_reports }]] = await pool.query('SELECT COUNT(*) as analyzed_reports FROM analyses');

    // 3. Risk Level Breakdown
    const [riskRows] = await pool.query(`
      SELECT risk_level, COUNT(*) as count 
      FROM analyses 
      GROUP BY risk_level
    `);
    
    // Map risk levels to default zero counts
    const risk_breakdown = { Low: 0, Medium: 0, High: 0, Critical: 0 };
    riskRows.forEach(row => {
      if (row.risk_level in risk_breakdown) {
        risk_breakdown[row.risk_level] = row.count;
      }
    });

    // 4. Incident Category Breakdown
    const [categoryRows] = await pool.query(`
      SELECT category, COUNT(*) as count 
      FROM incidents 
      GROUP BY category
    `);

    // 5. Monthly Incident Trend (Last 6 months)
    const [trendRows] = await pool.query(`
      SELECT DATE_FORMAT(incident_date, '%b %Y') as month, COUNT(*) as count
      FROM incidents
      WHERE incident_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
      GROUP BY month
      ORDER BY MIN(incident_date) ASC
    `);

    // 6. Recent Reports (Latest 5 records)
    const [recent_incidents] = await pool.query(`
      SELECT i.id, i.title, i.incident_date, i.location, i.category, i.department, 
             u.name as reporter_name, a.risk_level, a.id as analysis_id
      FROM incidents i
      LEFT JOIN users u ON i.created_by = u.id
      LEFT JOIN analyses a ON i.id = a.incident_id
      ORDER BY i.created_at DESC
      LIMIT 5
    `);

    return res.json({
      stats: {
        total_reports,
        analyzed_reports,
        risk_breakdown,
        category_breakdown: categoryRows,
        monthly_trends: trendRows,
        recent_incidents
      }
    });
  } catch (error) {
    next(error);
  }
};
