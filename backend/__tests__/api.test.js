const request = require('supertest');
const express = require('express');
const authRouter = require('../routes/auth');
const projectsRouter = require('../routes/projects');
const pool = require('../db');

const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/projects', projectsRouter);

beforeAll(async () => {
  await pool.query('DELETE FROM projects');
  await pool.query('DELETE FROM users');
});

afterAll(async () => {
  await pool.end();
});

describe('API Tests', () => {
  let token;
  const testUser = {
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
  };

  // User Authentication
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(testUser);
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('username', testUser.username);
  });

  it('should log in a user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  // Project Management
  it('should create a new project', async () => {
    const res = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ project_title: 'Test Project' });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('project_title', 'Test Project');
  });

  it('should get all projects for a user', async () => {
    const res = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });
});
