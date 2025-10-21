const request = require('supertest');
const express = require('express');
const path = require('path');
const fs = require('fs');
const authRouter = require('../routes/auth');
const projectsRouter = require('../routes/projects');
const pool = require('../db');

const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);

let token;
let projectId;
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'password123',
};

beforeAll(async () => {
  await pool.query('DELETE FROM pages');
  await pool.query('DELETE FROM projects');
  await pool.query('DELETE FROM users');

  // Register and login user to get token
  await request(app).post('/api/auth/register').send(testUser);
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: testUser.email, password: testUser.password });
  token = loginRes.body.token;

  // Create a project to be used in page tests
  const projectRes = await request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${token}`)
    .send({ project_title: 'Test Project for Pages' });
  projectId = projectRes.body.id;
});

afterAll(async () => {
  await pool.end();
});

describe('API Tests', () => {
  // User Authentication
  it('should register a new user', async () => {
    const newUser = { username: 'newuser', email: 'new@example.com', password: 'password123' };
    const res = await request(app)
      .post('/api/auth/register')
      .send(newUser);
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('username', newUser.username);
  });

  it('should log in a user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });

  // Project Management
  it('should create a new project', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ project_title: 'Another Test Project' });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('project_title', 'Another Test Project');
  });

  it('should get all projects for a user', async () => {
    const res = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('should get a single project', async () => {
    const res = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('id', projectId);
  });

  // Page Management
  it('should upload pages to a project', async () => {
    const filePath = path.join(__dirname, 'test-image.png');
    fs.writeFileSync(filePath, 'test image');

    const res = await request(app)
      .post(`/api/projects/${projectId}/pages`)
      .set('Authorization', `Bearer ${token}`)
      .attach('pages', filePath);

    fs.unlinkSync(filePath); // Clean up the test file

    expect(res.statusCode).toEqual(201);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0]).toHaveProperty('project_id', projectId);
  });

  it('should get all pages for a project', async () => {
    const res = await request(app)
      .get(`/api/projects/${projectId}/pages`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});
