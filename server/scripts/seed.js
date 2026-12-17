import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { User } from '../src/models/User.js';
import { Center } from '../src/models/Center.js';
import { PickupRequest } from '../src/models/PickupRequest.js';
import { PickupBatch } from '../src/models/PickupBatch.js';
import { Notification } from '../src/models/Notification.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { routingService } from '../src/services/routingService.js';

const DEMO_PASSWORD = 'Password123!';

const daysAgo = (days) => new Date(Date.now() - 86400000 * days);
const daysAhead = (days) => new Date(Date.now() + 86400000 * days);

export const seedDatabase = async () => {
  console.log('[Seed] Starting database seeding with New Delhi & Indian Cricket roster data...');

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, salt);

  // 1. Clean existing seeded records cleanly by email domain
  const oldSeedUsers = await User.find({ email: { $regex: /@recircuit\.(in|org)$/ } }).select('_id');
  const oldUserIds = oldSeedUsers.map((u) => u._id);
  const oldSeedCenters = await Center.find({
    $or: [{ ownerUserId: { $in: oldUserIds } }, { name: { $regex: /\[DEMO\]/ } }],
  }).select('_id');
  const oldCenterIds = oldSeedCenters.map((c) => c._id);

  await Promise.all([
    PickupRequest.deleteMany({
      $or: [
        { citizenId: { $in: oldUserIds } },
        { centerId: { $in: oldCenterIds } },
        { notes: { $regex: /\[DEMO\]/ } },
      ],
    }),
    PickupBatch.deleteMany({
      $or: [{ centerId: { $in: oldCenterIds } }, { notes: { $regex: /\[DEMO\]/ } }],
    }),
    Notification.deleteMany({ userId: { $in: oldUserIds } }),
    AuditLog.deleteMany({ actorUserId: { $in: oldUserIds } }),
    Center.deleteMany({ _id: { $in: oldCenterIds } }),
    User.deleteMany({ _id: { $in: oldUserIds } }),
  ]);

  // 2. Create Users (Indian Cricket Players Roster)
  const adminUser = await User.create({
    name: 'MS Dhoni',
    email: 'admin@recircuit.in',
    passwordHash,
    role: 'admin',
    phone: '+91-98110-10007',
    isActive: true,
  });

  // 10 Collection Center Operators
  const [
    centerUser1,
    centerUser2,
    centerUser3,
    centerUser4,
    centerUser5,
    centerUser6,
    centerUser7,
    centerUser8,
    centerUser9,
    centerUser10,
  ] = await User.create([
    { name: 'Virat Kohli', email: 'greenvalley@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-18018' },
    { name: 'Rohit Sharma', email: 'ecotask@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-45045' },
    { name: 'Jasprit Bumrah', email: 'yamuna@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-93093' },
    { name: 'Yuvraj Singh', email: 'dwarka@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-12012' },
    { name: 'Suresh Raina', email: 'rohini@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-03003' },
    { name: 'Gautam Gambhir', email: 'eastdelhi@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-05005' },
    { name: 'Virender Sehwag', email: 'najafgarh@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-31931' },
    { name: 'Zaheer Khan', email: 'vasantkunj@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-34034' },
    { name: 'Harbhajan Singh', email: 'pitampura@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-23023' },
    { name: 'Anil Kumble', email: 'shahdara@recircuit.in', passwordHash, role: 'center', phone: '+91-98110-61961' },
  ]);

  // 6 Resident Users
  const [sachinUser, hardikUser, jadejaUser, rahulUser, pantUser, gillUser] = await User.create([
    { name: 'Sachin Tendulkar', email: 'resident@recircuit.in', passwordHash, role: 'citizen', phone: '+91-98110-10010' },
    { name: 'Hardik Pandya', email: 'hardik.pandya@recircuit.in', passwordHash, role: 'citizen', phone: '+91-98111-33033' },
    { name: 'Ravindra Jadeja', email: 'ravindra.jadeja@recircuit.in', passwordHash, role: 'citizen', phone: '+91-98111-08008' },
    { name: 'KL Rahul', email: 'kl.rahul@recircuit.in', passwordHash, role: 'citizen', phone: '+91-98111-01001' },
    { name: 'Rishabh Pant', email: 'rishabh.pant@recircuit.in', passwordHash, role: 'citizen', phone: '+91-98111-17017' },
    { name: 'Shubman Gill', email: 'shubman.gill@recircuit.in', passwordHash, role: 'citizen', phone: '+91-98111-77077' },
  ]);

  console.log('[Seed] Created 17 Indian Cricket Roster users (1 Admin, 10 Center Operators, 6 Residents)');

  // 3. Create 10 Collection Centers across New Delhi (6 Verified, 3 Pending, 1 Rejected)
  const center1 = await Center.create({
    name: 'Delhi GreenValley E-Waste Hub',
    ownerUserId: centerUser1._id,
    address: {
      street: 'Block B, Connaught Place',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110001',
      country: 'India',
      formatted: 'Block B, Connaught Place, New Delhi, Delhi 110001',
    },
    location: { type: 'Point', coordinates: [77.2195, 28.6328] },
    acceptedCategories: ['laptops', 'smartphones', 'batteries', 'peripherals', 'cables_chargers', 'screens_displays', 'large_appliances'],
    verificationStatus: 'verified',
    verificationNotes: 'Verified Delhi CPCB-compliant collection hub in Central Delhi.',
    contactPhone: '+91-98110-18018',
    serviceRadiusKm: 35,
    isActive: true,
  });

  const center2 = await Center.create({
    name: 'Indraprastha Circular Logistics Depot',
    ownerUserId: centerUser2._id,
    address: {
      street: 'Plot 42, Okhla Industrial Estate Phase III',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110020',
      country: 'India',
      formatted: 'Plot 42, Okhla Industrial Estate Phase III, New Delhi, Delhi 110020',
    },
    location: { type: 'Point', coordinates: [77.2732, 28.5450] },
    acceptedCategories: ['laptops', 'smartphones', 'large_appliances', 'batteries', 'screens_displays'],
    verificationStatus: 'verified',
    verificationNotes: 'Approved Okhla industrial dismantling & recovery facility.',
    contactPhone: '+91-98110-45045',
    serviceRadiusKm: 30,
    isActive: true,
  });

  const center3 = await Center.create({
    name: 'Yamuna Clean Tech Refurbishers',
    ownerUserId: centerUser3._id,
    address: {
      street: '14/8 Ajmal Khan Road, Karol Bagh',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110005',
      country: 'India',
      formatted: '14/8 Ajmal Khan Road, Karol Bagh, New Delhi, Delhi 110005',
    },
    location: { type: 'Point', coordinates: [77.1905, 28.6512] },
    acceptedCategories: ['laptops', 'peripherals', 'cables_chargers', 'screens_displays'],
    verificationStatus: 'verified',
    verificationNotes: 'Certified West-Central Delhi IT hardware refurbishing hub.',
    contactPhone: '+91-98110-93093',
    serviceRadiusKm: 35,
    isActive: true,
  });

  const center4 = await Center.create({
    name: 'Dwarka EcoRecovery & Recycling Center',
    ownerUserId: centerUser4._id,
    address: {
      street: 'Sector 12, Pocket 4, Dwarka',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110078',
      country: 'India',
      formatted: 'Sector 12, Pocket 4, Dwarka, New Delhi, Delhi 110078',
    },
    location: { type: 'Point', coordinates: [77.0425, 28.5921] },
    acceptedCategories: ['laptops', 'smartphones', 'batteries', 'cables_chargers', 'peripherals'],
    verificationStatus: 'verified',
    verificationNotes: 'Verified South-West Delhi residential collection center.',
    contactPhone: '+91-98110-12012',
    serviceRadiusKm: 25,
    isActive: true,
  });

  const center5 = await Center.create({
    name: 'Rohini Green Circuit Facility',
    ownerUserId: centerUser5._id,
    address: {
      street: 'Plot 19, Sector 7, Rohini',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110085',
      country: 'India',
      formatted: 'Plot 19, Sector 7, Rohini, New Delhi, Delhi 110085',
    },
    location: { type: 'Point', coordinates: [77.1169, 28.7041] },
    acceptedCategories: ['smartphones', 'batteries', 'screens_displays', 'cables_chargers'],
    verificationStatus: 'verified',
    verificationNotes: 'Approved North-West Delhi battery & display recovery depot.',
    contactPhone: '+91-98110-03003',
    serviceRadiusKm: 30,
    isActive: true,
  });

  const center6 = await Center.create({
    name: 'Patparganj E-Waste Processing Unit',
    ownerUserId: centerUser6._id,
    address: {
      street: 'FIE Plot 88, Patparganj Industrial Area',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110092',
      country: 'India',
      formatted: 'FIE Plot 88, Patparganj Industrial Area, New Delhi, Delhi 110092',
    },
    location: { type: 'Point', coordinates: [77.3112, 28.6345] },
    acceptedCategories: ['laptops', 'large_appliances', 'screens_displays', 'peripherals'],
    verificationStatus: 'verified',
    verificationNotes: 'Verified East Delhi industrial processing unit.',
    contactPhone: '+91-98110-05005',
    serviceRadiusKm: 30,
    isActive: true,
  });

  // Pending & Rejected Centers (for Admin Center Approvals Queue)
  const center7 = await Center.create({
    name: 'Najafgarh Circular Tech Hub',
    ownerUserId: centerUser7._id,
    address: {
      street: 'Main Thana Road, Najafgarh',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110043',
      country: 'India',
      formatted: 'Main Thana Road, Najafgarh, New Delhi, Delhi 110043',
    },
    location: { type: 'Point', coordinates: [76.9798, 28.6092] },
    acceptedCategories: ['laptops', 'smartphones', 'batteries', 'large_appliances'],
    verificationStatus: 'pending',
    contactPhone: '+91-98110-31931',
    serviceRadiusKm: 25,
    isActive: true,
  });

  const center8 = await Center.create({
    name: 'Vasant Kunj Responsible E-Recyclers',
    ownerUserId: centerUser8._id,
    address: {
      street: 'Institutional Area, Sector C, Vasant Kunj',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110070',
      country: 'India',
      formatted: 'Institutional Area, Sector C, Vasant Kunj, New Delhi, Delhi 110070',
    },
    location: { type: 'Point', coordinates: [77.1558, 28.5293] },
    acceptedCategories: ['laptops', 'smartphones', 'cables_chargers', 'peripherals'],
    verificationStatus: 'pending',
    contactPhone: '+91-98110-34034',
    serviceRadiusKm: 20,
    isActive: true,
  });

  const center9 = await Center.create({
    name: 'Pitampura Digital Scrap Recovery',
    ownerUserId: centerUser9._id,
    address: {
      street: 'Netaji Subhash Place, Pitampura',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110034',
      country: 'India',
      formatted: 'Netaji Subhash Place, Pitampura, New Delhi, Delhi 110034',
    },
    location: { type: 'Point', coordinates: [77.1517, 28.6952] },
    acceptedCategories: ['screens_displays', 'laptops', 'batteries'],
    verificationStatus: 'pending',
    contactPhone: '+91-98110-23023',
    serviceRadiusKm: 25,
    isActive: true,
  });

  const center10 = await Center.create({
    name: 'Shahdara Metro Electronics Depot',
    ownerUserId: centerUser10._id,
    address: {
      street: 'GT Road, Shahdara',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110032',
      country: 'India',
      formatted: 'GT Road, Shahdara, New Delhi, Delhi 110032',
    },
    location: { type: 'Point', coordinates: [77.2918, 28.6736] },
    acceptedCategories: ['cables_chargers', 'peripherals'],
    verificationStatus: 'rejected',
    verificationNotes: 'Incomplete DPCC hazardous waste handling authorization certificate.',
    contactPhone: '+91-98110-61961',
    serviceRadiusKm: 15,
    isActive: false,
  });

  // Link centerId to all 10 center operators
  const centerAssignments = [
    [centerUser1, center1],
    [centerUser2, center2],
    [centerUser3, center3],
    [centerUser4, center4],
    [centerUser5, center5],
    [centerUser6, center6],
    [centerUser7, center7],
    [centerUser8, center8],
    [centerUser9, center9],
    [centerUser10, center10],
  ];
  await Promise.all(
    centerAssignments.map(([u, c]) => {
      u.centerId = c._id;
      return u.save();
    })
  );

  console.log('[Seed] Created 10 New Delhi collection centers (6 verified, 3 pending approval, 1 rejected)');

  // Helper to create pickups cleanly with realistic status history and timestamps
  const makeLoc = (street, postalCode, coords) => ({
    address: {
      street,
      city: 'New Delhi',
      state: 'Delhi',
      postalCode,
      formatted: `${street}, New Delhi, Delhi ${postalCode}`,
    },
    location: { type: 'Point', coordinates: coords },
  });

  const makeHistory = (citizen, centerOp, status, daysOffset = 1) => {
    const h = [{ status: 'pending', changedBy: citizen._id, note: 'Submitted by resident', changedAt: daysAgo(daysOffset + 3) }];
    if (status === 'rejected') {
      h.push({ status: 'rejected', changedBy: centerOp._id, note: 'Outside current hazardous battery handling capacity', changedAt: daysAgo(daysOffset + 2) });
      return h;
    }
    if (status === 'cancelled') {
      h.push({ status: 'cancelled', changedBy: citizen._id, note: 'Rescheduled by resident', changedAt: daysAgo(daysOffset + 1) });
      return h;
    }
    if (['accepted', 'scheduled', 'collected', 'processed'].includes(status)) {
      h.push({ status: 'accepted', changedBy: centerOp._id, note: 'Approved by facility', changedAt: daysAgo(daysOffset + 2) });
    }
    if (['scheduled', 'collected', 'processed'].includes(status)) {
      h.push({ status: 'scheduled', changedBy: centerOp._id, note: 'Assigned to New Delhi collection circuit', changedAt: daysAgo(daysOffset + 1) });
    }
    if (['collected', 'processed'].includes(status)) {
      h.push({ status: 'collected', changedBy: centerOp._id, note: 'Collected & weighed on facility scale', changedAt: daysAgo(daysOffset) });
    }
    if (status === 'processed') {
      h.push({ status: 'processed', changedBy: centerOp._id, note: 'Safely dismantled & recycled', changedAt: daysAgo(Math.max(0, daysOffset - 1)) });
    }
    return h;
  };

  // 4. Create 32 Pickup Requests across 6 Residents (5-7 pickups per resident, 18 at Center 1, 10 at Center 2, 4 across others)
  const pickupSpecs = [
    // --- CENTER 1 (Delhi GreenValley E-Waste Hub — 18 requests) ---
    // Batch 1 (Planned - 4 scheduled stops)
    {
      key: 'c1_b1_1',
      citizen: sachinUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'laptops', quantity: 2, estimatedWeightKg: 4.8 },
        { category: 'cables_chargers', quantity: 5, estimatedWeightKg: 1.2 },
      ],
      loc: makeLoc('24 Lodhi Road, Jor Bagh', '110003', [77.2156, 28.5912]),
      preferredDate: daysAhead(2),
      status: 'scheduled',
      notes: '2 old MacBooks and charging adapters at Jor Bagh main gate',
      createdDaysAgo: 2,
    },
    {
      key: 'c1_b1_2',
      citizen: hardikUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'screens_displays', quantity: 1, estimatedWeightKg: 7.5 },
        { category: 'peripherals', quantity: 3, estimatedWeightKg: 2.1 },
      ],
      loc: makeLoc('C-18 South Extension Part II', '110049', [77.2225, 28.5672]),
      preferredDate: daysAhead(2),
      status: 'scheduled',
      notes: '27-inch LED monitor, mechanical keyboard, and wireless mice',
      createdDaysAgo: 2,
    },
    {
      key: 'c1_b1_3',
      citizen: jadejaUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'smartphones', quantity: 4, estimatedWeightKg: 0.8 },
        { category: 'batteries', quantity: 10, estimatedWeightKg: 1.5 },
      ],
      loc: makeLoc('B-42 Greater Kailash Part I', '110048', [77.2412, 28.5528]),
      preferredDate: daysAhead(2),
      status: 'scheduled',
      notes: 'Safely boxed lithium phone batteries and old smartphones',
      createdDaysAgo: 3,
    },
    {
      key: 'c1_b1_4',
      citizen: rahulUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'laptops', quantity: 1, estimatedWeightKg: 2.3 },
        { category: 'peripherals', quantity: 2, estimatedWeightKg: 1.1 },
      ],
      loc: makeLoc('12 Barakhamba Road, Mandi House', '110001', [77.2286, 28.6285]),
      preferredDate: daysAhead(2),
      status: 'scheduled',
      notes: 'Office laptop and dual-band router hardware near Metro gate 2',
      createdDaysAgo: 3,
    },

    // Batch 2 (Planned - Lutyens & Chanakyapuri Morning Run - 3 stops)
    {
      key: 'c1_b2_1',
      citizen: sachinUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'smartphones', quantity: 3, estimatedWeightKg: 0.9 },
        { category: 'cables_chargers', quantity: 4, estimatedWeightKg: 0.8 },
      ],
      loc: makeLoc('15 Teen Murti Marg, Chanakyapuri', '110021', [77.1982, 28.6024]),
      preferredDate: daysAhead(3),
      status: 'scheduled',
      notes: 'Old tablets, mobile phones, and Type-C adaptors',
      createdDaysAgo: 1,
    },
    {
      key: 'c1_b2_2',
      citizen: pantUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'laptops', quantity: 2, estimatedWeightKg: 4.5 }],
      loc: makeLoc('44 Khan Market, Rabindra Nagar', '110003', [77.2270, 28.6001]),
      preferredDate: daysAhead(3),
      status: 'scheduled',
      notes: 'Studio workstations packed in cardboard box',
      createdDaysAgo: 1,
    },
    {
      key: 'c1_b2_3',
      citizen: gillUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'screens_displays', quantity: 1, estimatedWeightKg: 5.8 },
        { category: 'batteries', quantity: 6, estimatedWeightKg: 1.2 },
      ],
      loc: makeLoc('91 Golf Links Road', '110003', [77.2348, 28.5982]),
      preferredDate: daysAhead(3),
      status: 'scheduled',
      notes: 'Monitor and inverter backup batteries',
      createdDaysAgo: 1,
    },

    // Batch 3 (In Progress - South Delhi Residential Drive - 3 stops)
    {
      key: 'c1_b3_1',
      citizen: hardikUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'large_appliances', quantity: 1, estimatedWeightKg: 18.0 }],
      loc: makeLoc('D-22 Defence Colony', '110024', [77.2335, 28.5734]),
      preferredDate: daysAhead(0),
      status: 'scheduled',
      notes: 'Old microwave oven and stabilizer ready at ground floor',
      createdDaysAgo: 4,
    },
    {
      key: 'c1_b3_2',
      citizen: jadejaUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'laptops', quantity: 3, estimatedWeightKg: 6.4 }],
      loc: makeLoc('E-11 Panchsheel Park', '110017', [77.2145, 28.5425]),
      preferredDate: daysAhead(0),
      status: 'scheduled',
      notes: 'Three retired laptops with formatted drives',
      createdDaysAgo: 4,
    },
    {
      key: 'c1_b3_3',
      citizen: rahulUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'peripherals', quantity: 4, estimatedWeightKg: 3.2 },
        { category: 'cables_chargers', quantity: 8, estimatedWeightKg: 1.6 },
      ],
      loc: makeLoc('K-5 Green Park Main', '110016', [77.2065, 28.5594]),
      preferredDate: daysAhead(0),
      status: 'scheduled',
      notes: 'Printers, scanners, and network switches',
      createdDaysAgo: 4,
    },

    // Batch 4 (Completed - Connaught Place Commercial Loop - 3 historical stops)
    {
      key: 'c1_b4_1',
      citizen: sachinUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'large_appliances', quantity: 1, estimatedWeightKg: 22.0 }],
      loc: makeLoc('88 Janpath Market, Connaught Place', '110001', [77.2188, 28.6238]),
      preferredDate: daysAgo(15),
      status: 'processed',
      actualWeightKg: 24.5,
      notes: 'Old server UPS and desktop tower dismantled',
      createdDaysAgo: 18,
    },
    {
      key: 'c1_b4_2',
      citizen: gillUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'screens_displays', quantity: 2, estimatedWeightKg: 11.4 }],
      loc: makeLoc('F-21 Saket District Centre', '110017', [77.2167, 28.5285]),
      preferredDate: daysAgo(40),
      status: 'processed',
      actualWeightKg: 11.8,
      notes: 'Dual office monitors safely recycled',
      createdDaysAgo: 45,
    },
    {
      key: 'c1_b4_3',
      citizen: pantUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'laptops', quantity: 2, estimatedWeightKg: 5.0 },
        { category: 'batteries', quantity: 5, estimatedWeightKg: 1.5 },
      ],
      loc: makeLoc('28 Parliament Street', '110001', [77.2122, 28.6215]),
      preferredDate: daysAgo(70),
      status: 'collected',
      actualWeightKg: 6.9,
      notes: 'Collected from commercial block B',
      createdDaysAgo: 75,
    },

    // Batch 5 (Draft - Accepted unassigned/draft staging - 2 stops)
    {
      key: 'c1_b5_1',
      citizen: sachinUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'peripherals', quantity: 3, estimatedWeightKg: 2.5 },
        { category: 'smartphones', quantity: 2, estimatedWeightKg: 0.6 },
      ],
      loc: makeLoc('N-14 Greater Kailash II', '110048', [77.2435, 28.5342]),
      preferredDate: daysAhead(4),
      status: 'accepted',
      notes: 'Accepted for upcoming South Delhi draft batch',
      createdDaysAgo: 1,
    },
    {
      key: 'c1_b5_2',
      citizen: hardikUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'batteries', quantity: 12, estimatedWeightKg: 3.6 }],
      loc: makeLoc('J-19 Saket Block J', '110017', [77.2098, 28.5241]),
      preferredDate: daysAhead(4),
      status: 'accepted',
      notes: 'Sealed lithium battery pack ready for routing',
      createdDaysAgo: 1,
    },

    // Extra Pending & Unassigned Accepted Requests at Center 1 (for Center Incoming Queue!)
    {
      key: 'c1_pending_1',
      citizen: sachinUser,
      center: center1,
      centerOp: centerUser1,
      items: [
        { category: 'laptops', quantity: 1, estimatedWeightKg: 2.2 },
        { category: 'batteries', quantity: 4, estimatedWeightKg: 1.0 },
      ],
      loc: makeLoc('A-15 Hauz Khas Enclave', '110016', [77.2067, 28.5494]),
      preferredDate: daysAhead(5),
      status: 'pending',
      notes: 'Pending review for next South Delhi pickup batch',
      createdDaysAgo: 0,
    },
    {
      key: 'c1_pending_2',
      citizen: jadejaUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'screens_displays', quantity: 2, estimatedWeightKg: 12.0 }],
      loc: makeLoc('B-77 Malviya Nagar', '110017', [77.2111, 28.5356]),
      preferredDate: daysAhead(5),
      status: 'pending',
      notes: 'Two old CRT/LED monitors from home office',
      createdDaysAgo: 0,
    },
    {
      key: 'c1_accepted_unassigned',
      citizen: rahulUser,
      center: center1,
      centerOp: centerUser1,
      items: [{ category: 'cables_chargers', quantity: 15, estimatedWeightKg: 3.0 }],
      loc: makeLoc('102 Tolstoy Marg', '110001', [77.2215, 28.6258]),
      preferredDate: daysAhead(3),
      status: 'accepted',
      notes: 'Unassigned accepted cables & power bricks ready to add to a batch',
      createdDaysAgo: 1,
    },

    // --- CENTER 2 (Indraprastha Circular Logistics Depot — 10 requests) ---
    {
      key: 'c2_b1_1',
      citizen: pantUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'smartphones', quantity: 3, estimatedWeightKg: 0.7 }],
      loc: makeLoc('D-9 Lajpat Nagar II', '110024', [77.2432, 28.5698]),
      preferredDate: daysAhead(2),
      status: 'scheduled',
      notes: 'Old smartphones packed safely for Okhla depot',
      createdDaysAgo: 2,
    },
    {
      key: 'c2_b1_2',
      citizen: sachinUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'large_appliances', quantity: 1, estimatedWeightKg: 26.0 }],
      loc: makeLoc('S-32 Kalkaji Main Market', '110019', [77.2588, 28.5378]),
      preferredDate: daysAhead(2),
      status: 'scheduled',
      notes: 'Old refrigerator compressor & PCB board',
      createdDaysAgo: 2,
    },
    {
      key: 'c2_b1_3',
      citizen: gillUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'laptops', quantity: 4, estimatedWeightKg: 9.2 }],
      loc: makeLoc('B-112 Chittaranjan Park', '110019', [77.2498, 28.5415]),
      preferredDate: daysAhead(2),
      status: 'scheduled',
      notes: 'Four office laptops ready at security desk',
      createdDaysAgo: 2,
    },
    {
      key: 'c2_b2_1',
      citizen: hardikUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'screens_displays', quantity: 3, estimatedWeightKg: 16.5 }],
      loc: makeLoc('404 Eros Corporate Tower, Nehru Place', '110019', [77.2512, 28.5494]),
      preferredDate: daysAgo(20),
      status: 'collected',
      actualWeightKg: 17.2,
      notes: 'Nehru Place IT hardware batch collected',
      createdDaysAgo: 25,
    },
    {
      key: 'c2_b2_2',
      citizen: jadejaUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'laptops', quantity: 5, estimatedWeightKg: 11.5 }],
      loc: makeLoc('215 Meghdoot Building, Nehru Place', '110019', [77.2528, 28.5482]),
      preferredDate: daysAgo(50),
      status: 'processed',
      actualWeightKg: 12.1,
      notes: 'Workstation laptops recycled at Okhla plant',
      createdDaysAgo: 55,
    },
    {
      key: 'c2_p6',
      citizen: rahulUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'batteries', quantity: 8, estimatedWeightKg: 4.0 }],
      loc: makeLoc('E-45 East of Kailash', '110065', [77.2485, 28.5565]),
      preferredDate: daysAhead(4),
      status: 'pending',
      notes: 'UPS sealed batteries awaiting review',
      createdDaysAgo: 0,
    },
    {
      key: 'c2_p7',
      citizen: pantUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'large_appliances', quantity: 1, estimatedWeightKg: 19.5 }],
      loc: makeLoc('A-88 New Friends Colony', '110025', [77.2682, 28.5625]),
      preferredDate: daysAhead(4),
      status: 'accepted',
      notes: 'Old washing machine motor & control unit',
      createdDaysAgo: 1,
    },
    {
      key: 'c2_p8',
      citizen: gillUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'smartphones', quantity: 6, estimatedWeightKg: 1.4 }],
      loc: makeLoc('C-14 Sarita Vihar', '110076', [77.2912, 28.5322]),
      preferredDate: daysAhead(5),
      status: 'pending',
      notes: 'Family old smartphones & feature phones',
      createdDaysAgo: 0,
    },
    {
      key: 'c2_p9',
      citizen: hardikUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'laptops', quantity: 1, estimatedWeightKg: 2.5 }],
      loc: makeLoc('M-9 Jasola Vihar', '110025', [77.2835, 28.5418]),
      preferredDate: daysAgo(105),
      status: 'processed',
      actualWeightKg: 2.6,
      notes: 'Historical collection Q3',
      createdDaysAgo: 110,
    },
    {
      key: 'c2_p10',
      citizen: sachinUser,
      center: center2,
      centerOp: centerUser2,
      items: [{ category: 'batteries', quantity: 20, estimatedWeightKg: 8.5 }],
      loc: makeLoc('B-12 Maharani Bagh', '110065', [77.2618, 28.5724]),
      preferredDate: daysAgo(5),
      status: 'rejected',
      notes: 'Damaged industrial lead-acid cells (requires specialized pickup)',
      createdDaysAgo: 6,
    },

    // --- CENTERS 3, 4, 5, 6 (4 requests across rest of Delhi so every resident has 5-7 items/requests!) ---
    {
      key: 'c3_p1',
      citizen: jadejaUser,
      center: center3,
      centerOp: centerUser3,
      items: [
        { category: 'peripherals', quantity: 5, estimatedWeightKg: 3.5 },
        { category: 'cables_chargers', quantity: 10, estimatedWeightKg: 2.0 },
      ],
      loc: makeLoc('7/12 Rajinder Nagar', '110060', [77.1842, 28.6412]),
      preferredDate: daysAhead(3),
      status: 'accepted',
      notes: 'Keyboards, routers, and HDMI cables for Karol Bagh hub',
      createdDaysAgo: 1,
    },
    {
      key: 'c4_p1',
      citizen: rahulUser,
      center: center4,
      centerOp: centerUser4,
      items: [{ category: 'laptops', quantity: 2, estimatedWeightKg: 4.6 }],
      loc: makeLoc('Plot 11, Sector 10, Dwarka', '110075', [77.0582, 28.5812]),
      preferredDate: daysAhead(3),
      status: 'pending',
      notes: 'Two Dell laptops for Dwarka EcoRecovery',
      createdDaysAgo: 0,
    },
    {
      key: 'c5_p1',
      citizen: pantUser,
      center: center5,
      centerOp: centerUser5,
      items: [{ category: 'screens_displays', quantity: 1, estimatedWeightKg: 6.2 }],
      loc: makeLoc('Pocket B-4, Sector 11, Rohini', '110085', [77.1142, 28.7285]),
      preferredDate: daysAhead(4),
      status: 'collected',
      actualWeightKg: 6.4,
      notes: 'Collected by Rohini Green Circuit van',
      createdDaysAgo: 12,
    },
    {
      key: 'c6_p1',
      citizen: gillUser,
      center: center6,
      centerOp: centerUser6,
      items: [{ category: 'large_appliances', quantity: 1, estimatedWeightKg: 20.0 }],
      loc: makeLoc('A-54 Preet Vihar, Vikas Marg', '110092', [77.2952, 28.6418]),
      preferredDate: daysAhead(2),
      status: 'pending',
      notes: 'Old desktop printer/copier unit in East Delhi',
      createdDaysAgo: 0,
    },
  ];

  const createdPickups = {};
  for (const spec of pickupSpecs) {
    const doc = await PickupRequest.create({
      citizenId: spec.citizen._id,
      centerId: spec.center._id,
      items: spec.items,
      pickupLocation: spec.loc,
      preferredDate: spec.preferredDate,
      status: spec.status,
      actualWeightKg: spec.actualWeightKg ?? null,
      notes: spec.notes,
      statusHistory: makeHistory(spec.citizen, spec.centerOp, spec.status, spec.createdDaysAgo),
      createdAt: daysAgo(spec.createdDaysAgo),
      updatedAt: daysAgo(Math.max(0, spec.createdDaysAgo - 1)),
    });
    createdPickups[spec.key] = doc;
  }

  console.log(`[Seed] Created ${Object.keys(createdPickups).length} pickup requests across New Delhi`);

  // 5. Create 7 Pickup Batches (5 at Center 1 + 2 at Center 2)
  const batchConfigs = [
    {
      name: 'New Delhi Central & South Circuit',
      center: center1,
      keys: ['c1_b1_3', 'c1_b1_4', 'c1_b1_2', 'c1_b1_1'], // crisscrossed initial order for real route reduction!
      status: 'planned',
      scheduledAt: daysAhead(2),
      notes: 'Daily morning recovery circuit covering Connaught Place, Barakhamba, Jor Bagh, South Ex II, and GK-I',
      optimize: true,
    },
    {
      name: 'Lutyens & Chanakyapuri Morning Run',
      center: center1,
      keys: ['c1_b2_3', 'c1_b2_1', 'c1_b2_2'],
      status: 'planned',
      scheduledAt: daysAhead(3),
      notes: 'Central Delhi embassy & Khan Market collection loop',
      optimize: true,
    },
    {
      name: 'South Delhi Residential Drive',
      center: center1,
      keys: ['c1_b3_2', 'c1_b3_1', 'c1_b3_3'],
      status: 'in_progress',
      scheduledAt: daysAhead(0),
      notes: 'Vehicle dispatched across Defence Colony, Panchsheel Park, and Green Park',
      optimize: true,
    },
    {
      name: 'Connaught Place Commercial Loop',
      center: center1,
      keys: ['c1_b4_1', 'c1_b4_2', 'c1_b4_3'],
      status: 'completed',
      scheduledAt: daysAgo(15),
      completedAt: daysAgo(15),
      notes: 'Completed commercial recovery trip across Janpath, Parliament St, and Saket',
      optimize: true,
    },
    {
      name: 'Greater Kailash II & Saket Staging',
      center: center1,
      keys: ['c1_b5_1', 'c1_b5_2'],
      status: 'draft',
      scheduledAt: daysAhead(4),
      notes: 'Draft staging batch — click Optimize Route (OSRM) to compute road sequence',
      optimize: false,
    },
    {
      name: 'Okhla & Lajpat Nagar Circuit',
      center: center2,
      keys: ['c2_b1_2', 'c2_b1_1', 'c2_b1_3'],
      status: 'planned',
      scheduledAt: daysAhead(2),
      notes: 'South-East Delhi collection circuit from Okhla Phase III',
      optimize: true,
    },
    {
      name: 'Nehru Place IT Park Recovery',
      center: center2,
      keys: ['c2_b2_1', 'c2_b2_2'],
      status: 'completed',
      scheduledAt: daysAgo(20),
      completedAt: daysAgo(20),
      notes: 'Completed commercial electronics recovery at Nehru Place',
      optimize: true,
    },
  ];

  let firstBatchId = null;
  let firstBatchDist = 0;

  for (const cfg of batchConfigs) {
    const reqDocs = cfg.keys.map((k) => createdPickups[k]);
    const batch = await PickupBatch.create({
      name: cfg.name,
      centerId: cfg.center._id,
      requestIds: reqDocs.map((r) => r._id),
      status: cfg.status === 'draft' ? 'draft' : 'draft',
      scheduledAt: cfg.scheduledAt,
      completedAt: cfg.completedAt || null,
      notes: cfg.notes,
    });

    // Link batchId back to pickup requests
    await Promise.all(
      reqDocs.map((r) => {
        r.batchId = batch._id;
        return r.save();
      })
    );

    if (cfg.optimize) {
      try {
        const stops = reqDocs.map((r) => ({
          requestId: r._id,
          coordinates: r.pickupLocation.location.coordinates,
        }));
        const plan = await routingService.planAndOptimizeBatchRoute(cfg.center, stops);
        batch.orderedRequestIds = plan.orderedRequestIds;
        batch.routeDistanceMeters = plan.optimizedOrder.distanceMeters;
        batch.routeDurationSeconds = plan.optimizedOrder.durationSeconds;
        batch.originalDistanceMeters = plan.originalOrder.distanceMeters;
        batch.originalDurationSeconds = plan.originalOrder.durationSeconds;
        batch.reductionPercent = plan.reductionPercent;
        batch.routeGeometry = plan.optimizedOrder.geometry;
        batch.routeGeneratedAt = plan.routeGeneratedAt;
        batch.routeProvider = plan.routeProvider;
        batch.status = cfg.status;
        await batch.save();
      } catch (err) {
        console.warn(`[Seed] Route warning for "${cfg.name}":`, err.message);
        batch.status = cfg.status;
        await batch.save();
      }
    }

    if (!firstBatchId) {
      firstBatchId = batch._id;
      firstBatchDist = batch.routeDistanceMeters;
    }
  }

  console.log(`[Seed] Created 7 Pickup Batches across New Delhi (5 at Center 1, 2 at Center 2)`);

  // 6. Create Realistic In-App Notifications
  await Notification.create([
    {
      userId: sachinUser._id,
      type: 'REQUEST_SCHEDULED',
      title: 'Pickup Scheduled in New Delhi Circuit',
      message: 'Your Jor Bagh pickup has been scheduled with Delhi GreenValley E-Waste Hub.',
      relatedRequestId: createdPickups.c1_b1_1._id,
    },
    {
      userId: sachinUser._id,
      type: 'REQUEST_PROCESSED',
      title: 'E-Waste Recycled & Processed',
      message: 'Your Janpath Market workstation (24.5 kg) was safely processed under CPCB norms.',
      relatedRequestId: createdPickups.c1_b4_1._id,
    },
    {
      userId: centerUser1._id,
      type: 'BATCH_CREATED',
      title: 'New Delhi Central & South Circuit Planned',
      message: '4 stops optimized from Connaught Place depot with live road geometry.',
    },
    {
      userId: centerUser1._id,
      type: 'REQUEST_CREATED',
      title: 'New Resident Pickup Pending Review',
      message: 'New pickup request received from Hauz Khas Enclave and Malviya Nagar.',
      relatedRequestId: createdPickups.c1_pending_1._id,
    },
    {
      userId: adminUser._id,
      type: 'SYSTEM_ALERT',
      title: '3 Collection Centers Awaiting Approval',
      message: 'Najafgarh, Vasant Kunj, and Pitampura facilities submitted onboarding documents.',
    },
  ]);

  // 7. Create Audit Logs
  await AuditLog.create([
    {
      actorUserId: adminUser._id,
      action: 'CENTER_VERIFIED',
      entityType: 'Center',
      entityId: center1._id.toString(),
      previousValue: { verificationStatus: 'pending' },
      newValue: { verificationStatus: 'verified', name: center1.name },
    },
    {
      actorUserId: adminUser._id,
      action: 'CENTER_REJECTED',
      entityType: 'Center',
      entityId: center10._id.toString(),
      previousValue: { verificationStatus: 'pending' },
      newValue: { verificationStatus: 'rejected', name: center10.name },
    },
    {
      actorUserId: centerUser1._id,
      action: 'BATCH_ROUTE_OPTIMIZED',
      entityType: 'PickupBatch',
      entityId: firstBatchId.toString(),
      newValue: { distanceMeters: firstBatchDist, city: 'New Delhi' },
    },
    {
      actorUserId: centerUser1._id,
      action: 'PICKUP_STATUS_UPDATED',
      entityType: 'PickupRequest',
      entityId: createdPickups.c1_b4_1._id.toString(),
      previousValue: { status: 'collected' },
      newValue: { status: 'processed', actualWeightKg: 24.5 },
    },
  ]);

  console.log('[Seed] Database seeding completed successfully!');
  console.log('====================================================');
  console.log(' DEMO ACCOUNTS CREATED (New Delhi / Indian Roster):');
  console.log(' - Platform Admin (MS Dhoni):     admin@recircuit.in       / ' + DEMO_PASSWORD);
  console.log(' - Center 1 (Virat Kohli):        greenvalley@recircuit.in / ' + DEMO_PASSWORD);
  console.log(' - Center 2 (Rohit Sharma):       ecotask@recircuit.in     / ' + DEMO_PASSWORD);
  console.log(' - Center 3 (Jasprit Bumrah):     yamuna@recircuit.in      / ' + DEMO_PASSWORD);
  console.log(' - Resident (Sachin Tendulkar):   resident@recircuit.in    / ' + DEMO_PASSWORD);
  console.log('====================================================');
};

// If run directly from terminal
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { connectDB, disconnectDB } = await import('../src/config/db.js');
  try {
    await connectDB();
    await seedDatabase();
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed Error] Failed:', err);
    process.exit(1);
  }
}
