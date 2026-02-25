import express from 'express';
import sqlite3 from 'sqlite3';
import cors from 'cors';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Initialize SQLite Database
const dbPath = join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    db.run(
      `CREATE TABLE IF NOT EXISTS logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        voltage REAL NOT NULL,
        current REAL NOT NULL,
        power REAL NOT NULL,
        energy REAL NOT NULL
      )`,
      (err) => {
        if (!err) {
          // Check if we need to seed
          db.get('SELECT COUNT(*) as count FROM logs', (err, row) => {
            if (row && row.count === 0) {
              console.log('Seeding database with dummy data...');
              const stmt = db.prepare('INSERT INTO logs (timestamp, voltage, current, power, energy) VALUES (?, ?, ?, ?, ?)');
              
              // Seed 2000 rows of dummy data representing hourly logs
              // Spanning across roughly 83 days (almost 3 months back)
              let baseTime = new Date().getTime() - (2000 * 60 * 60 * 1000); 
              for (let i = 0; i < 2000; i++) {
                // Log recorded exactly every 1 hour
                const d = new Date(baseTime + i * 60 * 60 * 1000);
                
                const pad = (n) => n.toString().padStart(2, '0');
                const ts = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
                
                // Simulate daily variations: slightly higher load during daytime (08:00 - 18:00)
                const hour = d.getHours();
                const isDayTime = hour >= 8 && hour <= 18;
                
                const voltage = (215 + Math.random() * (isDayTime ? 10 : 20)).toFixed(1);
                const current = (isDayTime ? (1.5 + Math.random() * 2.0) : (0.2 + Math.random() * 0.8)).toFixed(2);
                const power = (Math.round(voltage * current)).toFixed(0);
                // Energy accumulated in 1 hour
                const energy = (power / 1000).toFixed(4); 
                
                stmt.run(ts, voltage, current, power, energy);
              }
              stmt.finalize();
              console.log('Database seeded.');
            }
          });
        }
      }
    );
  }
});

// GET /api/logs endpoint for the data table
app.get('/api/logs', (req, res) => {
  const { page = 1, limit = 10, search, date } = req.query;
  const offset = (page - 1) * limit;

  let query = 'SELECT * FROM logs WHERE 1=1';
  const params = [];
  let searchTerm = '';

  if (search) {
    query += ' AND (voltage LIKE ? OR current LIKE ? OR power LIKE ? OR energy LIKE ?)';
    searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  if (date) {
    query += ' AND timestamp LIKE ?';
    params.push(`${date}%`);
  }

  query += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
  
  db.all(query, [...params, limit, offset], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    let countQuery = 'SELECT COUNT(*) as count FROM logs WHERE 1=1';
    const countParams = [];

    if (search) {
      countQuery += ' AND (voltage LIKE ? OR current LIKE ? OR power LIKE ? OR energy LIKE ?)';
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm); // Use previous searchTerm
    }

    if (date) {
      countQuery += ' AND timestamp LIKE ?';
      countParams.push(`${date}%`);
    }

    // Since we need searchTerm inside count we handle it above, wait, var scope:
    // It's fine since we do that above

    let finalCountQuery = 'SELECT COUNT(*) as count FROM logs WHERE 1=1';
    let finalCountParams = [];
    if (search) {
      const st = `%${search}%`;
      finalCountQuery += ' AND (voltage LIKE ? OR current LIKE ? OR power LIKE ? OR energy LIKE ?)';
      finalCountParams.push(st, st, st, st);
    }
    if (date) {
      finalCountQuery += ' AND timestamp LIKE ?';
      finalCountParams.push(`${date}%`);
    }

    db.get(finalCountQuery, finalCountParams, (err, row) => {
       if (err) {
         return res.status(500).json({ error: err.message });
       }
       res.json({
         data: rows,
         total: row.count,
         page: parseInt(page),
         totalPages: Math.ceil(row.count / limit)
       });
    });
  });
});

// GET /api/summary for accumulation and prediction
app.get('/api/summary', (req, res) => {
  const { month } = req.query; // Expecting YYYY-MM format
  
  let query = 'SELECT SUM(energy) as totalEnergy FROM logs';
  let params = [];
  
  if (month) {
      query += ' WHERE timestamp LIKE ?';
      params.push(`${month}%`);
  }
  
  db.get(query, params, (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    const totalEnergy = row.totalEnergy || 0; // in kWh
    // For example, Rp 1,444.70 per kWh
    const predictedCost = totalEnergy * 1444.70;
    
    res.json({
      totalEnergy: totalEnergy,
      predictedCost: predictedCost
    });
  });
});

const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
