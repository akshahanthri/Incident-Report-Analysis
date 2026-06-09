const bcrypt = require('bcryptjs');
const { pool, initializeDatabase } = require('./src/config/db');

async function seedDatabase() {
  console.log('Starting MySQL database seeding process...');

  try {
    // 1. Ensure tables are created first
    await initializeDatabase();

    // 2. Clear existing demo data to prevent duplicate primary keys
    console.log('Clearing old sample records (cascade will clean analyses/logs)...');
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('TRUNCATE TABLE audit_logs');
    await pool.query('TRUNCATE TABLE analyses');
    await pool.query('TRUNCATE TABLE incidents');
    await pool.query('TRUNCATE TABLE users');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('Database tables cleared successfully.');

    // 3. Hash passwords for seed users
    const salt = await bcrypt.genSalt(10);
    const hashAdmin = await bcrypt.hash('admin123', salt);
    const hashOfficer = await bcrypt.hash('officer123', salt);
    const hashAnalyst = await bcrypt.hash('analyst123', salt);

    // 4. Insert Seed Users
    console.log('Inserting seed users (Admin, Safety Officer, Analyst)...');
    const [userResult] = await pool.query(`
      INSERT INTO users (name, email, password_hash, role) VALUES 
      ('Administrator', 'admin@company.com', ?, 'Admin'),
      ('Safety Officer Jane', 'officer@company.com', ?, 'Safety Officer'),
      ('Analyst Bob', 'analyst@company.com', ?, 'Analyst')
    `, [hashAdmin, hashOfficer, hashAnalyst]);

    const adminId = userResult.insertId;
    const officerId = adminId + 1;
    const analystId = adminId + 2;

    // 5. Insert Incidents
    console.log('Inserting high-quality realistic safety incidents...');
    
    // Incident 1: Slip and fall (Low/Medium Risk)
    const [inc1Result] = await pool.query(`
      INSERT INTO incidents (title, incident_date, location, department, category, description, created_by)
      VALUES (
        'Slip and Fall Incident near Loading Bay 2 Escalator',
        '2026-05-12',
        'Loading Bay 2 Corridor',
        'Logistics & Warehousing',
        'Injury',
        'At approximately 09:15 AM, an operations technician was walking down the Loading Bay 2 corridor near the escalator when they slipped on an accumulation of water on the floor. There were no wet floor warning signs posted. The technician fell backward, impact landing on their wrist and lower back. Immediate aid was administered by coworkers, and the technician was transported to local occupational clinic for evaluation. Diagnostic X-rays showed a sprained right wrist. The source of water was traced to a leaking overhead AC air conditioning condensation drain line.',
        ?
      )
    `, [officerId]);
    const inc1Id = inc1Result.insertId;

    // Incident 2: Hydraulic leak forklift (Medium Risk)
    const [inc2Result] = await pool.query(`
      INSERT INTO incidents (title, incident_date, location, department, category, description, created_by)
      VALUES (
        'Hydraulic Pressure Leak and Uncontrolled Drop on Forklift #7',
        '2026-05-18',
        'Material Shipping Dock Area 3',
        'Operations & Production',
        'Equipment Failure',
        'During routine palletized cargo loading inside Material Shipping Dock Area 3, Forklift #7 experienced an abrupt, total loss of hydraulic lift pressure. The forklift was holding a load of packaged steel parts weighting 1.8 tons at an elevated height of 1.5 meters. The hydraulic pressure loss caused the mast to descend rapidly and drop the load directly onto the concrete floor. The drop ruptured the packaging, but parts remained contained. Approximately 4.5 liters of hydraulic fluid sprayed out onto the floor. Operator immediately cut engine. Spill absorbents were deployed. No personnel were near the load and no injuries occurred.',
        ?
      )
    `, [officerId]);
    const inc2Id = inc2Result.insertId;

    // Incident 3: Vapor release warehouse (Critical Risk)
    const [inc3Result] = await pool.query(`
      INSERT INTO incidents (title, incident_date, location, department, category, description, created_by)
      VALUES (
        'Punctured Drum Solvent Chemical Leak in Warehouse C',
        '2026-05-28',
        'Warehouse C Hazardous High-Rack Sector',
        'Health, Safety & Environment (HSE)',
        'Environmental Incident',
        'During high-rack replenishment maneuvers in Warehouse C, an automated vertical-guided forklift struck a steel support pallet, causing a 55-gallon drum of concentrated isopropyl solvent to fall from a height of 3 meters. The impact punctured the lower seam of the drum, resulting in rapid liquid solvent outflow and vaporization. The Warehouse vapor alarm triggered immediately. The safety supervisor activated the emergency evacuation siren. Containment HAZMAT units deployed within 6 minutes, isolating liquid drainage lines and applying vapor suppression foam. Warehouse C was evacuated for 4 hours. Air monitors confirmed safe levels before reentry. No occupational exposure injuries reported.',
        ?
      )
    `, [adminId]);
    const inc3Id = inc3Result.insertId;

    // 6. Insert pre-calculated Safety AI Analyses for the Incidents
    console.log('Inserting pre-packaged detailed safety analyses (JSON schemas)...');
    
    // Analysis 1: Slip and Fall
    const analysis1 = {
      executive_summary: "An operations technician suffered a right wrist sprain after slipping on pooled water in the Loading Bay 2 corridor. The slip was caused by water leaking from an unmaintained overhead air conditioning condensation line. Wet floor warning signs were absent, worsening the hazard. The technician received offsite medical treatment and returned to work under restricted duty.",
      root_causes: [
        "Neglected preventative maintenance inspection schedules for overhead air conditioning drain lines, leading to condensation clogging and overflows.",
        "Absence of safety inspection patrols to spot corridor liquid accumulations and execute immediate containment."
      ],
      contributing_factors: [
        "Inadequate communication between cleaning crews and maintenance teams regarding active overhead leaks.",
        "High foot-traffic density through the Loading Bay 2 corridor during change-of-shift cycles."
      ],
      corrective_actions: [
        "Deploy wet floor warning barriers immediately and mop the accumulated water.",
        "Flush and clean the leaking overhead AC condensation drain line."
      ],
      preventive_measures: [
        "Implement a monthly PM preventative maintenance protocol for all overhead HVAC drainage systems.",
        "Install drip-collection pans equipped with automatic moisture sensor alerts above corridors."
      ],
      risk_level: "Medium",
      recommendations: [
        "Implement an integrated facility report ticketing app to streamline active leak notifications.",
        "Provide refresher training to warehouse operations staff on the 'Clean-As-You-Go' safety guidelines."
      ]
    };

    await pool.query(`
      INSERT INTO analyses 
        (incident_id, model_used, executive_summary, root_causes, contributing_factors, corrective_actions, preventive_measures, recommendations, risk_level)
      VALUES (?, 'Gemini', ?, ?, ?, ?, ?, ?, 'Medium')
    `, [
      inc1Id,
      analysis1.executive_summary,
      JSON.stringify(analysis1.root_causes),
      JSON.stringify(analysis1.contributing_factors),
      JSON.stringify(analysis1.corrective_actions),
      JSON.stringify(analysis1.preventive_measures),
      JSON.stringify(analysis1.recommendations)
    ]);

    // Analysis 2: Forklift failure
    const analysis2 = {
      executive_summary: "Forklift #7 suffered an unexpected hydraulic system failure during loading operations, causing an uncontrolled drop of a 1.8-ton load and a hydraulic fluid spill. The mechanical failure was caused by the rupture of a high-pressure feed hose. Operator quick actions isolated the hazard immediately; no injuries were reported.",
      root_causes: [
        "Severe mechanical fatigue and cracking of the main high-pressure lift hydraulic hose, which had exceeded its operating life metrics.",
        "Ineffective pre-operation forklift checksheets that failed to evaluate hose abrasion and wear."
      ],
      contributing_factors: [
        "Extended fleet operational demand, causing maintenance inspection backlogs.",
        "Extreme heat loading during double-shift warehouse cargo schedules."
      ],
      corrective_actions: [
        "Isolate Forklift #7 and apply dry absorbent granules to clean hydraulic fluid.",
        "Re-package and secure the dropped load of steel parts to verify damage."
      ],
      preventive_measures: [
        "Establish a rigid life-cycle replacement program for all high-pressure hydraulic hoses on material handling machinery.",
        "Transition paper pre-operation checks to a mobile application enforcing photo-verification of hydraulic lines."
      ],
      risk_level: "High",
      recommendations: [
        "Perform a complete safety integrity inspection on all active facility forklifts within 48 hours.",
        "Integrate shock-sensors on forklift masts to trigger lockouts during rapid descent failures."
      ]
    };

    await pool.query(`
      INSERT INTO analyses 
        (incident_id, model_used, executive_summary, root_causes, contributing_factors, corrective_actions, preventive_measures, recommendations, risk_level)
      VALUES (?, 'Grok', ?, ?, ?, ?, ?, ?, 'High')
    `, [
      inc2Id,
      analysis2.executive_summary,
      JSON.stringify(analysis2.root_causes),
      JSON.stringify(analysis2.contributing_factors),
      JSON.stringify(analysis2.corrective_actions),
      JSON.stringify(analysis2.preventive_measures),
      JSON.stringify(analysis2.recommendations)
    ]);

    // Analysis 3: Vapor Release
    const analysis3 = {
      executive_summary: "An automated vertical-guided forklift struck a steel pallet in Warehouse C, causing a 55-gallon drum of concentrated solvent to fall and rupture. This triggered vapor alarms and required emergency evacuation. HAZMAT containment teams isolated liquid leaks safely within minutes; no injuries occurred.",
      root_causes: [
        "Misalignment and sensor dust blockage on the automated forklift vertical positioning laser scanner arrays, causing distance calculation failure.",
        "Absence of structural drum retention guard rails on chemical storage high-rack corners."
      ],
      contributing_factors: [
        "Dim lighting conditions in the Warehouse C rack sector, limiting operator visual backup.",
        "Incomplete storage hazard segregation, placing highly-volatile solvent drums in overhead racks rather than ground level safety containment basins."
      ],
      corrective_actions: [
        "Initiate emergency evacuation siren and isolate liquid drainage flow lines immediately.",
        "Apply specialized chemical suppression foam to neutralize isopropyl vapors."
      ],
      preventive_measures: [
        "Install heavy-duty structural steel retention rails at all chemical high-rack loading intersections.",
        "Restrict hazardous liquid chemical drum storage exclusively to designated ground-level containment basins."
      ],
      risk_level: "Critical",
      recommendations: [
        "Establish daily laser sensor diagnostic calibrations for all automated guided vehicles.",
        "Install acoustic real-time ambient gas detectors tied directly to ventilation exhaust shutter controls."
      ]
    };

    await pool.query(`
      INSERT INTO analyses 
        (incident_id, model_used, executive_summary, root_causes, contributing_factors, corrective_actions, preventive_measures, recommendations, risk_level)
      VALUES (?, 'Gemini', ?, ?, ?, ?, ?, ?, 'Critical')
    `, [
      inc3Id,
      analysis3.executive_summary,
      JSON.stringify(analysis3.root_causes),
      JSON.stringify(analysis3.contributing_factors),
      JSON.stringify(analysis3.corrective_actions),
      JSON.stringify(analysis3.preventive_measures),
      JSON.stringify(analysis3.recommendations)
    ]);

    // 7. Insert Audit Logs
    console.log('Inserting seed operational audit logs...');
    await pool.query(`
      INSERT INTO audit_logs (user_id, action, timestamp) VALUES 
      (?, 'User account registered: Administrator (admin@company.com) as role Admin', DATE_SUB(NOW(), INTERVAL 5 DAY)),
      (?, 'User account registered: Safety Officer Jane (officer@company.com) as role Safety Officer', DATE_SUB(NOW(), INTERVAL 5 DAY)),
      (?, 'User account registered: Analyst Bob (analyst@company.com) as role Analyst', DATE_SUB(NOW(), INTERVAL 5 DAY)),
      (?, 'User logged in: Safety Officer Jane (officer@company.com)', DATE_SUB(NOW(), INTERVAL 4 DAY)),
      (?, 'Created incident report: "Slip and Fall Incident near Loading Bay 2 Escalator" (ID: 1)', DATE_SUB(NOW(), INTERVAL 4 DAY)),
      (?, 'Triggered safety AI analysis for: "Slip and Fall Incident near Loading Bay 2 Escalator" (ID: 1) using Gemini', DATE_SUB(NOW(), INTERVAL 4 DAY)),
      (?, 'Created incident report: "Hydraulic Pressure Leak and Uncontrolled Drop on Forklift #7" (ID: 2)', DATE_SUB(NOW(), INTERVAL 3 DAY)),
      (?, 'Triggered safety AI analysis for: "Hydraulic Pressure Leak and Uncontrolled Drop on Forklift #7" (ID: 2) using Grok', DATE_SUB(NOW(), INTERVAL 3 DAY)),
      (?, 'User logged in: Administrator (admin@company.com)', DATE_SUB(NOW(), INTERVAL 2 DAY)),
      (?, 'Updated safety system settings: Model set to Gemini, Ollama endpoint to http://localhost:11434', DATE_SUB(NOW(), INTERVAL 2 DAY)),
      (?, 'Created incident report: "Punctured Drum Solvent Chemical Leak in Warehouse C" (ID: 3)', DATE_SUB(NOW(), INTERVAL 1 DAY)),
      (?, 'Triggered safety AI analysis for: "Punctured Drum Solvent Chemical Leak in Warehouse C" (ID: 3) using Gemini', DATE_SUB(NOW(), INTERVAL 1 DAY))
    `, [
      adminId, officerId, analystId,
      officerId, officerId, officerId,
      officerId, officerId,
      adminId, adminId,
      adminId, adminId
    ]);

    console.log('==================================================');
    console.log('MySQL Database seeding process completed successfully!');
    console.log('Seed Credentials for Testing:');
    console.log('1. Admin:          admin@company.com   / admin123');
    console.log('2. Safety Officer:  officer@company.com / officer123');
    console.log('3. Analyst:         analyst@company.com / analyst123');
    console.log('==================================================');
    
    // Explicitly end connection pool to exit seeding process gracefully
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Fatal Seeding Error: Failed to seed MySQL database:', error.message);
    process.exit(1);
  }
}

seedDatabase();
