const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Create a new project
router.post('/', auth, async (req, res) => {
  const { project_title, series_name, volume, chapter } = req.body;
  const { userId } = req.user;

  if (!project_title) {
    return res.status(400).json({ message: 'Project title is required' });
  }

  try {
    const newProject = await pool.query(
      'INSERT INTO projects (project_title, series_name, volume, chapter, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [project_title, series_name, volume, chapter, userId]
    );

    res.status(201).json(newProject.rows[0]);
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all projects for the logged-in user
router.get('/', auth, async (req, res) => {
  const { userId } = req.user;

  try {
    const projects = await pool.query('SELECT * FROM projects WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    res.json(projects.rows);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
