const { pool } = require('../config/db');

exports.getAnalyticsDashboard = async (req, res, next) => {
  try {
    // 1. Overall Incident Counts
    const [totalIncidentsRows] = await pool.query('SELECT COUNT(*) as count FROM incidents');
    const totalIncidents = totalIncidentsRows[0].count;

    // 2. Incident Category Distribution
    const [categoryRows] = await pool.query('SELECT category, COUNT(*) as count FROM incidents GROUP BY category');
    
    // 3. Department Wise Risk
    const [deptRows] = await pool.query(`
      SELECT i.department, COUNT(*) as count 
      FROM incidents i 
      GROUP BY i.department
    `);

    // 4. Trend over time (Last 6 months approximation)
    const [trendRows] = await pool.query(`
      SELECT DATE_FORMAT(incident_date, '%Y-%m') as month, COUNT(*) as count 
      FROM incidents 
      GROUP BY month 
      ORDER BY month ASC 
      LIMIT 12
    `);

    // 5. Aggregated Risk Levels from analyses
    const [riskRows] = await pool.query(`
      SELECT risk_level, COUNT(*) as count
      FROM analyses
      GROUP BY risk_level
    `);

    return res.json({
      total_incidents: totalIncidents,
      category_distribution: categoryRows,
      department_distribution: deptRows,
      monthly_trend: trendRows,
      risk_distribution: riskRows
    });
  } catch (err) {
    next(err);
  }
};
