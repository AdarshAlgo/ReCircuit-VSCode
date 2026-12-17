import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { Center } from '../src/models/Center.js';
import { PickupRequest } from '../src/models/PickupRequest.js';
import { signToken } from '../src/utils/jwt.js';

describe('Pickup Request Workflow & State Transitions Suite', () => {
  let residentUser, residentToken, otherResident, otherResidentToken;
  let centerOperator, centerOperatorToken, otherCenterOperator, otherCenterOperatorToken;
  let verifiedCenter, otherCenter;

  beforeEach(async () => {
    residentUser = await User.create({
      name: 'Sachin Tendulkar',
      email: 'sachin@recircuit.in',
      passwordHash: 'hash',
      role: 'citizen',
    });
    residentToken = signToken({ id: residentUser._id, role: 'citizen' });

    otherResident = await User.create({
      name: 'Hardik Pandya',
      email: 'hardik@recircuit.in',
      passwordHash: 'hash',
      role: 'citizen',
    });
    otherResidentToken = signToken({ id: otherResident._id, role: 'citizen' });

    centerOperator = await User.create({
      name: 'Virat Kohli',
      email: 'virat@recircuit.in',
      passwordHash: 'hash',
      role: 'center',
    });
    centerOperatorToken = signToken({ id: centerOperator._id, role: 'center' });

    otherCenterOperator = await User.create({
      name: 'Rohit Sharma',
      email: 'rohit@recircuit.in',
      passwordHash: 'hash',
      role: 'center',
    });
    otherCenterOperatorToken = signToken({ id: otherCenterOperator._id, role: 'center' });

    verifiedCenter = await Center.create({
      name: 'Delhi Recycler 1',
      ownerUserId: centerOperator._id,
      address: { street: 'Connaught Place', city: 'New Delhi', state: 'Delhi', postalCode: '110001' },
      location: { type: 'Point', coordinates: [77.2195, 28.6328] },
      verificationStatus: 'verified',
      isActive: true,
    });
    centerOperator.centerId = verifiedCenter._id;
    await centerOperator.save();

    otherCenter = await Center.create({
      name: 'Noida Recycler 2',
      ownerUserId: otherCenterOperator._id,
      address: { street: 'Sector 18', city: 'Noida', state: 'Uttar Pradesh', postalCode: '201301' },
      location: { type: 'Point', coordinates: [77.3260, 28.5700] },
      verificationStatus: 'verified',
      isActive: true,
    });
    otherCenterOperator.centerId = otherCenter._id;
    await otherCenterOperator.save();
  });

  it('allows resident to create valid pickup request in pending state', async () => {
    const payload = {
      centerId: verifiedCenter._id.toString(),
      items: [
        { category: 'laptops', quantity: 2, estimatedWeightKg: 5.0 },
      ],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date(Date.now() + 86400000).toISOString(),
      notes: 'Please call at Jor Bagh gate',
    };

    const res = await request(app)
      .post('/api/v1/pickups')
      .set('Authorization', `Bearer ${residentToken}`)
      .send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.pickup.status).toBe('pending');
    expect(res.body.data.pickup.statusHistory.length).toBe(1);
  });

  it('rejects pickup creation with negative quantities or weights', async () => {
    const invalidPayload = {
      centerId: verifiedCenter._id.toString(),
      items: [
        { category: 'laptops', quantity: -1, estimatedWeightKg: 0 },
      ],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date().toISOString(),
    };

    const res = await request(app)
      .post('/api/v1/pickups')
      .set('Authorization', `Bearer ${residentToken}`)
      .send(invalidPayload);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('prevents a resident from reading another resident’s pickup request', async () => {
    const pickup = await PickupRequest.create({
      citizenId: residentUser._id,
      centerId: verifiedCenter._id,
      items: [{ category: 'laptops', quantity: 1, estimatedWeightKg: 2.5 }],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date(),
      status: 'pending',
    });

    const res = await request(app)
      .get(`/api/v1/pickups/${pickup._id}`)
      .set('Authorization', `Bearer ${otherResidentToken}`);

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });

  it('enforces status transition state machine (cannot skip directly to processed)', async () => {
    const pickup = await PickupRequest.create({
      citizenId: residentUser._id,
      centerId: verifiedCenter._id,
      items: [{ category: 'laptops', quantity: 1, estimatedWeightKg: 2.5 }],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date(),
      status: 'pending',
    });

    // Attempting pending -> processed should fail with 422 Unprocessable
    const res = await request(app)
      .patch(`/api/v1/center/pickups/${pickup._id}/status`)
      .set('Authorization', `Bearer ${centerOperatorToken}`)
      .send({ status: 'processed' });

    expect(res.status).toBe(422);
    expect(res.body.code).toBe('INVALID_PICKUP_STATE');

    // Valid transition pending -> accepted succeeds
    const validRes = await request(app)
      .patch(`/api/v1/center/pickups/${pickup._id}/status`)
      .set('Authorization', `Bearer ${centerOperatorToken}`)
      .send({ status: 'accepted', note: 'Ready for batching' });

    expect(validRes.status).toBe(200);
    expect(validRes.body.data.pickup.status).toBe('accepted');
  });

  it('prevents center operator from modifying requests assigned to another center', async () => {
    const pickup = await PickupRequest.create({
      citizenId: residentUser._id,
      centerId: verifiedCenter._id, // Owned by centerOperator
      items: [{ category: 'laptops', quantity: 1, estimatedWeightKg: 2.5 }],
      pickupLocation: {
        address: { street: '24 Lodhi Road', city: 'New Delhi', state: 'Delhi', postalCode: '110003' },
        location: { type: 'Point', coordinates: [77.2156, 28.5912] },
      },
      preferredDate: new Date(),
      status: 'pending',
    });

    // otherCenterOperator tries to accept it
    const res = await request(app)
      .patch(`/api/v1/center/pickups/${pickup._id}/status`)
      .set('Authorization', `Bearer ${otherCenterOperatorToken}`)
      .send({ status: 'accepted' });

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });
});
