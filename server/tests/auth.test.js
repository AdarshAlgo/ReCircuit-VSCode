import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Authentication & Authorization Suite', () => {
  const residentPayload = {
    name: 'Smriti Mandhana',
    email: 'smriti.mandhana@recircuit.in',
    password: 'Password123!',
    phone: '+91-98110-18018',
    role: 'citizen',
  };

  it('successfully registers a new resident account with token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(residentPayload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(residentPayload.email.toLowerCase());
    expect(res.body.data.user.role).toBe('citizen');
    expect(res.body.data.token).toBeDefined();
    // Password hash must NEVER be exposed
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects public registration attempts with admin role', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        ...residentPayload,
        email: 'hacker@recircuit.in',
        role: 'admin',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects duplicate email registration', async () => {
    await request(app).post('/api/v1/auth/register').send(residentPayload);

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send(residentPayload);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('CONFLICT');
  });

  it('logs in successfully with correct credentials and rejects incorrect password', async () => {
    await request(app).post('/api/v1/auth/register').send(residentPayload);

    // Valid login
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: residentPayload.email,
        password: residentPayload.password,
      });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.token).toBeDefined();
    expect(loginRes.body.data.user.email).toBe(residentPayload.email);

    // Invalid password
    const failRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: residentPayload.email,
        password: 'WrongPassword!',
      });

    expect(failRes.status).toBe(401);
    expect(failRes.body.success).toBe(false);
  });

  it('prevents residents from accessing admin-only endpoints', async () => {
    const regRes = await request(app).post('/api/v1/auth/register').send(residentPayload);
    const token = regRes.body.data.token;

    const res = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('FORBIDDEN');
  });
});
