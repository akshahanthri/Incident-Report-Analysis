const { pool } = require('../config/db');
const { extractTextFromBuffer } = require('../utils/textExtractor');

// 1. Create Incident
exports.createIncident = async (req, res, next) => {
  const { title, incident_date, location, department, category, description } = req.body;
  const createdBy = req.user.id;

  try {
    if (!title || !incident_date || !location || !department || !category || !description) {
      return res.status(400).json({ error: { message: 'All incident detail fields are required' } });
    }

    const validCategories = ['Accident', 'Near Miss', 'Injury', 'Equipment Failure', 'Environmental Incident', 'Fire Incident'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: { message: 'Invalid incident category' } });
    }

    // Insert incident into MySQL
    const [result] = await pool.query(
      `INSERT INTO incidents (title, incident_date, location, department, category, description, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, incident_date, location, department, category, description, createdBy]
    );
    const incidentId = result.insertId;

    // Log the event in Audit Logs
    await pool.query(
      'INSERT INTO audit_logs (user_id, action) VALUES (?, ?)',
      [createdBy, `Created incident report: "${title}" (ID: ${incidentId})`]
    );

    return res.status(201).json({
      message: 'Incident report created successfully',
      incident: {
        id: incidentId,
        title,
        incident_date,
        location,
        department,
        category,
        description,
        created_by: createdBy,
        created_at: new Date()
      }
    });
  } catch (error) {
    next(error);
  }
};

// 2. Fetch all incidents (with search, multi-filters, and sorting)
exports.getIncidents = async (req, res, next) => {
  try {
    const { search, category, department, risk_level, start_date, end_date, sort_by = 'incident_date', sort_order = 'DESC' } = req.query;

    let sql = `
      SELECT i.*, u.name as reporter_name, a.risk_level, a.id as analysis_id
      FROM incidents i
      LEFT JOIN users u ON i.created_by = u.id
      LEFT JOIN analyses a ON i.id = a.incident_id
      WHERE 1=1
    `;
    const params = [];

    // Search query matching title, location, or description
    if (search) {
      sql += ` AND (i.title LIKE ? OR i.location LIKE ? OR i.description LIKE ?)`;
      const searchWild = `%${search}%`;
      params.push(searchWild, searchWild, searchWild);
    }

    // Category filter
    if (category) {
      sql += ` AND i.category = ?`;
      params.push(category);
    }

    // Department filter
    if (department) {
      sql += ` AND i.department = ?`;
      params.push(department);
    }

    // Risk level filter
    if (risk_level) {
      sql += ` AND a.risk_level = ?`;
      params.push(risk_level);
    }

    // Date range filter
    if (start_date) {
      sql += ` AND i.incident_date >= ?`;
      params.push(start_date);
    }
    if (end_date) {
      sql += ` AND i.incident_date <= ?`;
      params.push(end_date);
    }

    // Validate sorting parameters to prevent SQL injection
    const allowedSortBy = ['incident_date', 'created_at', 'title', 'category', 'department', 'risk_level'];
    const finalSortBy = allowedSortBy.includes(sort_by) ? `i.${sort_by}` : 'i.incident_date';
    const finalSortOrder = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    sql += ` ORDER BY ${finalSortBy} ${finalSortOrder}`;

    const [incidents] = await pool.query(sql, params);
    return res.json({ incidents });
  } catch (error) {
    next(error);
  }
};

// 3. Get single incident by ID (with analysis details)
exports.getIncidentById = async (req, res, next) => {
  const { id } = req.params;

  try {
    const [incidents] = await pool.query(
      `SELECT i.*, u.name as reporter_name, u.email as reporter_email, a.risk_level, a.model_used, 
              a.executive_summary, a.root_causes, a.contributing_factors, 
              a.corrective_actions, a.preventive_measures, a.recommendations, a.id as analysis_id
       FROM incidents i
       LEFT JOIN users u ON i.created_by = u.id
       LEFT JOIN analyses a ON i.id = a.incident_id
       WHERE i.id = ?`,
      [id]
    );

    if (incidents.length === 0) {
      return res.status(404).json({ error: { message: 'Incident report not found' } });
    }

    return res.json({ incident: incidents[0] });
  } catch (error) {
    next(error);
  }
};

// 4. Update Incident
exports.updateIncident = async (req, res, next) => {
  const { id } = req.params;
  const { title, incident_date, location, department, category, description } = req.body;

  try {
    // 1. Verify existence
    const [existing] = await pool.query('SELECT id, title FROM incidents WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: { message: 'Incident report not found' } });
    }

    // 2. Validate
    if (!title || !incident_date || !location || !department || !category || !description) {
      return res.status(400).json({ error: { message: 'All fields are required' } });
    }

    // 3. Update MySQL
    await pool.query(
      `UPDATE incidents 
       SET title = ?, incident_date = ?, location = ?, department = ?, category = ?, description = ?
       WHERE id = ?`,
      [title, incident_date, location, department, category, description, id]
    );

    // 4. Log audit action
    await pool.query(
      'INSERT INTO audit_logs (user_id, action) VALUES (?, ?)',
      [req.user.id, `Updated incident report details: "${title}" (ID: ${id})`]
    );

    return res.json({
      message: 'Incident report updated successfully',
      incident: { id, title, incident_date, location, department, category, description }
    });
  } catch (error) {
    next(error);
  }
};

// 5. Delete Incident
exports.deleteIncident = async (req, res, next) => {
  const { id } = req.params;

  try {
    // Verify existence
    const [existing] = await pool.query('SELECT id, title FROM incidents WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: { message: 'Incident report not found' } });
    }

    const title = existing[0].title;

    // Delete from MySQL (cascade will delete analysis records automatically due to foreign key constraint)
    await pool.query('DELETE FROM incidents WHERE id = ?', [id]);

    // Log audit action
    await pool.query(
      'INSERT INTO audit_logs (user_id, action) VALUES (?, ?)',
      [req.user.id, `Deleted incident report: "${title}" (ID: ${id})`]
    );

    return res.json({ message: `Incident report "${title}" (ID: ${id}) deleted successfully` });
  } catch (error) {
    next(error);
  }
};

// 6. Extract Text from Uploaded File
exports.extractText = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    console.log(`Extracting text from uploaded file: ${req.file.originalname} (${req.file.mimetype})`);
    const extractedText = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);

    // Clean up extracted text formatting (remove trailing whitespaces and normalize line breaks)
    const cleanedText = extractedText.replace(/\r\n/g, '\n').trim();

    return res.json({
      message: 'Text extracted successfully',
      filename: req.file.originalname,
      size: req.file.size,
      text: cleanedText
    });
  } catch (error) {
    console.error('File text extraction failure:', error.message);
    return res.status(422).json({
      error: { message: error.message || 'Failed to process file and extract text content' }
    });
  }
};
