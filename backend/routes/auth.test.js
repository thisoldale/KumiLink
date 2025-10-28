const request = require('supertest');
const express = require('express');
const authRouter = require('./auth');
const db = require('../db');

const app = express();
app.use(express.json());
app.use('/api/auth', authRouter);

afterAll(() => {
  db.close();
});

describe('Auth Endpoints', () => {
  beforeEach(async () => {
    await db.query('DELETE FROM users');
  });

  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        password: 'password',
        email: 'test@example.com',
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
  });

  it('should log in an existing user', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        username: 'testuser',
        password: 'password',
        email: 'test@example.com',
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        username: 'testuser',
        password: 'password',
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });
});
