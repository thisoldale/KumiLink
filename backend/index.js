const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: 'db',
  database: process.env.POSTGRES_DB,
  password: process.env.POSTGRES_PASSWORD,
  port: 5432,
});

app.get('/api/message', async (req, res) => {
  try {
    const dbResponse = await pool.query('SELECT NOW()');
    res.json({ message: `Hello from the backend! The time in the database is: ${dbResponse.rows[0].now}` });
  } catch (error) {
    console.error('Error connecting to the database', error);
    res.status(500).json({ message: 'Hello from the backend! (Could not connect to the database)' });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
