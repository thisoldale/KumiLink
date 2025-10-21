const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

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

// Get a single project
router.get('/:projectId', auth, async (req, res) => {
  const { projectId } = req.params;
  const { userId } = req.user;

  try {
    const project = await pool.query('SELECT * FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
    if (project.rows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project.rows[0]);
  } catch (error) {
    console.error('Error fetching project:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all pages for a project
router.get('/:projectId/pages', auth, async (req, res) => {
  const { projectId } = req.params;

  try {
    const pages = await pool.query('SELECT * FROM pages WHERE project_id = $1 ORDER BY page_number ASC', [projectId]);
    res.json(pages.rows);
  } catch (error) {
    console.error('Error fetching pages:', error);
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

// Upload pages to a project
router.post('/:projectId/pages', auth, upload.array('pages'), async (req, res) => {
  const { projectId } = req.params;
  const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({ message: 'No files uploaded' });
  }

  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const pagePromises = files.map((file, index) => {
        const { filename, path: filepath } = file;
        return client.query(
          'INSERT INTO pages (project_id, page_number, filename, filepath) VALUES ($1, $2, $3, $4) RETURNING *',
          [projectId, index + 1, filename, filepath]
        );
      });

      const results = await Promise.all(pagePromises);
      const insertedPages = results.map(result => result.rows[0]);

      await client.query('COMMIT');
      res.status(201).json(insertedPages);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error uploading pages:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
