import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Center } from '../src/models/Center.js';
import { PickupRequest } from '../src/models/PickupRequest.js';
import { signToken } from '../src/utils/jwt.js';

describe('Pickup Batch & Route Optimization Suite', () => {
  let centerOperator, centerToken, center, resident;
  let p1, p2, p3;

  beforeEach(async () => {
    centerOperator = await User.create({
      name: 'Virat Kohli',
      email: 'virat.batch@recircuit.in',
      passwordHash: 'hash',
      role: 'center',
    });
    centerToken = signToken({ id: centerOperator._id, role: 'center' });

    resident = await User.create({
      name: 'Ravindra Jadeja',
      email: 'jadeja.route@recircuit.in',
      passwordHash: 'hash',
      role: 'citizen',
    });

    center = await Center.create({
      name: 'Delhi Depot Center',
      ownerUserId: centerOperator._id,
      address: { street: 'Connaught Place', city: 'New Delhi', state: 'Delhi', postalCode: '110001' },
      location: { type: 'Point', coordinates: [77.2195, 28.6328] },
      verificationStatus: 'verified',
      isActive: true,
    });
    centerOperator.centerId = center._id;
    await centerOperator.save();

    // Create 3 accepted requests in New Delhi
    p1 = await PickupRequest.create({
      citizenId: resident._id,
      centerId: center._id,
      items: [{ category: 'laptops', quantity: 1, estimatedWeightKg: 2 }],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date(),
      status: 'accepted',
    });

    p2 = await PickupRequest.create({
      citizenId: resident._id,
      centerId: center._id,
      items: [{ category: 'smartphones', quantity: 2, estimatedWeightKg: 0.5 }],
      pickupLocation: {
        address: { street: 'C-18 South Ex II', city: 'New Delhi', state: 'Delhi', postalCode: '110049' },
        location: { type: 'Point', coordinates: [77.2225, 28.5672] },
      },
      preferredDate: new Date(),
      status: 'accepted',
    });

    p3 = await PickupRequest.create({
      citizenId: resident._id,
      centerId: center._id,
      items: [{ category: 'batteries', quantity: 5, estimatedWeightKg: 1 }],
      pickupLocation: {
        address: { street: 'B-42 Greater Kailash I', city: 'New Delhi', state: 'Delhi', postalCode: '110048' },
        location: { type: 'Point', coordinates: [77.2412, 28.5528] },
      },
      preferredDate: new Date(),
      status: 'accepted',
    });
  });

  it('successfully creates a batch and transitions requests to scheduled status', async () => {
    const res = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', `Bearer ${centerToken}`)
      .send({
        name: 'New Delhi Morning Circuit',
        requestIds: [p1._id.toString(), p2._id.toString(), p3._id.toString()],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.batch.requestIds.length).toBe(3);

    // Verify requests in database are linked and marked scheduled
    const updatedP1 = await PickupRequest.findById(p1._id);
    expect(updatedP1.batchId.toString()).toBe(res.body.data.batch._id);
    expect(updatedP1.status).toBe('scheduled');
  });

  it('prevents assigning a request that is already in an active batch', async () => {
    // Create first batch
    await request(app)
      .post('/api/v1/batches')
      .set('Authorization', `Bearer ${centerToken}`)
      .send({
        name: 'Batch 1',
        requestIds: [p1._id.toString()],
      });

    // Attempt second batch containing same request
    const res = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', `Bearer ${centerToken}`)
      .send({
        name: 'Batch 2',
        requestIds: [p1._id.toString(), p2._id.toString()],
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('optimizes batch route and stores road geometry and reduction metrics', async () => {
    const createRes = await request(app)
      .post('/api/v1/batches')
      .set('Authorization', `Bearer ${centerToken}`)
      .send({
        name: 'New Delhi Optimization Test Batch',
        requestIds: [p1._id.toString(), p2._id.toString(), p3._id.toString()],
      });

    const batchId = createRes.body.data.batch._id;

    const optRes = await request(app)
      .post(`/api/v1/batches/${batchId}/optimize-route`)
      .set('Authorization', `Bearer ${centerToken}`);

    expect(optRes.status).toBe(200);
    expect(optRes.body.success).toBe(true);
    expect(optRes.body.data.routeDistanceMeters).toBeGreaterThan(0);
    expect(optRes.body.data.orderedRequestIds.length).toBe(3);
    expect(optRes.body.data.routeGeometry).toBeDefined();
    expect(typeof optRes.body.data.reductionPercent).toBe('number');
  });
});
