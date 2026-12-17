import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Center } from '../src/models/Center.js';
import { PickupRequest } from '../src/models/PickupRequest.js';
import { signToken } from '../src/utils/jwt.js';

describe('Analytics & Impact Metrics Suite', () => {
  let residentUser, residentToken, centerOperator, adminUser, adminToken;
  let center;

  beforeEach(async () => {
    adminUser = await User.create({
      name: 'MS Dhoni',
      email: 'admin@recircuit.in',
      passwordHash: 'hash',
      role: 'admin',
    });
    adminToken = signToken({ id: adminUser._id, role: 'admin' });

    residentUser = await User.create({
      name: 'Smriti Mandhana',
      email: 'smriti@recircuit.in',
      passwordHash: 'hash',
      role: 'citizen',
    });
    residentToken = signToken({ id: residentUser._id, role: 'citizen' });

    centerOperator = await User.create({
      name: 'Jasprit Bumrah',
      email: 'bumrah@recircuit.in',
      passwordHash: 'hash',
      role: 'center',
    });

    center = await Center.create({
      name: 'Delhi Green Center',
      ownerUserId: centerOperator._id,
      address: { street: 'Connaught Place', city: 'New Delhi', state: 'Delhi', postalCode: '110001' },
      location: { type: 'Point', coordinates: [77.2195, 28.6328] },
      verificationStatus: 'verified',
      isActive: true,
    });
    centerOperator.centerId = center._id;
    await centerOperator.save();

    // Create 1 completed request with actualWeightKg = 15.5
    await PickupRequest.create({
      citizenId: residentUser._id,
      centerId: center._id,
      items: [{ category: 'laptops', quantity: 3, estimatedWeightKg: 12.0 }],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date(),
      status: 'collected',
      actualWeightKg: 15.5,
    });

    // Create 1 pending request
    await PickupRequest.create({
      citizenId: residentUser._id,
      centerId: center._id,
      items: [{ category: 'batteries', quantity: 2, estimatedWeightKg: 1.0 }],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date(),
      status: 'pending',
    });
  });

  it('resident analytics accurately computes total requests, status counts, and verified collected weight', async () => {
    const res = await request(app)
      .get('/api/v1/analytics/citizen')
      .set('Authorization', `Bearer ${residentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.summary.totalRequests).toBe(2);
    expect(res.body.data.summary.pendingRequests).toBe(1);
    expect(res.body.data.summary.completedPickups).toBe(1);
    expect(res.body.data.summary.totalRecordedWeightKg).toBe(15.5);
  });

  it('admin analytics reflects platform-wide verified metrics', async () => {
    const res = await request(app)
      .get('/api/v1/analytics/admin')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.summary.totalUsers).toBe(3);
    expect(res.body.data.summary.totalCenters).toBe(1);
    expect(res.body.data.summary.totalPickups).toBe(2);
    expect(res.body.data.summary.totalWeightKg).toBe(15.5);
  });
});
