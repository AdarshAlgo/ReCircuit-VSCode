import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Center } from '../src/models/Center.js';
import { signToken } from '../src/utils/jwt.js';

describe('Center Management & Geolocation Suite', () => {
  let adminToken, centerOwnerToken, centerOwner, verifiedCenter, pendingCenter;

  beforeEach(async () => {
    // Create admin
    const admin = await User.create({
      name: 'MS Dhoni',
      email: 'admin@recircuit.in',
      passwordHash: 'hash',
      role: 'admin',
    });
    adminToken = signToken({ id: admin._id, role: 'admin' });

    // Create center operator
    centerOwner = await User.create({
      name: 'Virat Kohli',
      email: 'virat.center@recircuit.in',
      passwordHash: 'hash',
      role: 'center',
    });
    centerOwnerToken = signToken({ id: centerOwner._id, role: 'center' });

    // Create 1 verified center in New Delhi
    verifiedCenter = await Center.create({
      name: 'Delhi EcoRecycle Verified Hub',
      ownerUserId: centerOwner._id,
      address: {
        street: 'Block B, Connaught Place',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110001',
        country: 'India',
      },
      location: {
        type: 'Point',
        coordinates: [77.2195, 28.6328],
      },
      acceptedCategories: ['laptops', 'smartphones'],
      verificationStatus: 'verified',
      isActive: true,
    });

    centerOwner.centerId = verifiedCenter._id;
    await centerOwner.save();

    // Create 1 pending unverified center in New Delhi
    pendingCenter = await Center.create({
      name: 'Pending Rohini E-Waste Depot',
      ownerUserId: centerOwner._id,
      address: {
        street: 'Sector 7, Rohini',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110085',
        country: 'India',
      },
      location: {
        type: 'Point',
        coordinates: [77.1169, 28.7041],
      },
      acceptedCategories: ['batteries'],
      verificationStatus: 'pending',
      isActive: true,
    });
  });

  it('excludes unverified centers from public verified center listings', async () => {
    const res = await request(app).get('/api/v1/centers');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const centerNames = res.body.data.centers.map((c) => c.name);
    expect(centerNames).toContain('Delhi EcoRecycle Verified Hub');
    expect(centerNames).not.toContain('Pending Rohini E-Waste Depot');
  });

  it('rejects center creation with invalid coordinates', async () => {
    const invalidPayload = {
      name: 'Invalid Coord Center',
      address: {
        street: '10 Janpath Road',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110001',
      },
      location: {
        type: 'Point',
        coordinates: [-250, 28], // Invalid longitude (< -180)
      },
      acceptedCategories: ['laptops'],
    };

    const res = await request(app)
      .post('/api/v1/centers')
      .set('Authorization', `Bearer ${centerOwnerToken}`)
      .send(invalidPayload);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('allows admin to verify a pending center and update status', async () => {
    const res = await request(app)
      .patch(`/api/v1/admin/centers/${pendingCenter._id}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'verified',
        notes: 'Delhi facility documentation inspected and approved.',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.center.verificationStatus).toBe('verified');

    // Now it should be visible in public listings
    const publicRes = await request(app).get('/api/v1/centers');
    const centerNames = publicRes.body.data.centers.map((c) => c.name);
    expect(centerNames).toContain('Pending Rohini E-Waste Depot');
  });
});
