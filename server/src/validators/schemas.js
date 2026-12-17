import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().trim().email('Invalid email address').toLowerCase(),
    password: z.string().min(6, 'Password must be at least 6 characters').max(100),
    phone: z.string().trim().max(20).optional().default(''),
    role: z.enum(['citizen', 'center'], {
      errorMap: () => ({ message: 'Role must be either citizen or center' }),
    }).default('citizen'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Invalid email address').toLowerCase(),
    password: z.string().min(1, 'Password is required'),
  }),
});

const coordinatesSchema = z.tuple([
  z.number().min(-180).max(180), // longitude
  z.number().min(-90).max(90),   // latitude
]);

export const createCenterSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Center name is required').max(150),
    address: z.object({
      street: z.string().trim().min(1, 'Street is required'),
      city: z.string().trim().min(1, 'City is required'),
      state: z.string().trim().min(1, 'State is required'),
      postalCode: z.string().trim().min(1, 'Postal code is required'),
      country: z.string().trim().default('India'),
    }),
    location: z.object({
      type: z.literal('Point').default('Point'),
      coordinates: coordinatesSchema,
    }),
    acceptedCategories: z.array(z.string()).min(1, 'At least one accepted category is required'),
    contactPhone: z.string().trim().optional().default(''),
    serviceRadiusKm: z.number().min(1).max(500).optional().default(25),
  }),
});

export const updateCenterSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(150).optional(),
    address: z.object({
      street: z.string().trim().min(1).optional(),
      city: z.string().trim().min(1).optional(),
      state: z.string().trim().min(1).optional(),
      postalCode: z.string().trim().min(1).optional(),
      country: z.string().trim().optional(),
    }).optional(),
    location: z.object({
      type: z.literal('Point').default('Point'),
      coordinates: coordinatesSchema,
    }).optional(),
    acceptedCategories: z.array(z.string()).min(1).optional(),
    contactPhone: z.string().trim().optional(),
    serviceRadiusKm: z.number().min(1).max(500).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const createPickupSchema = z.object({
  body: z.object({
    centerId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Center ID'),
    items: z.array(
      z.object({
        category: z.string().trim().min(1, 'Category is required'),
        quantity: z.number().int().min(1, 'Quantity must be at least 1'),
        estimatedWeightKg: z.number().positive('Estimated weight must be greater than 0'),
      })
    ).min(1, 'At least one item is required'),
    pickupLocation: z.object({
      address: z.object({
        street: z.string().trim().min(1, 'Street is required'),
        city: z.string().trim().min(1, 'City is required'),
        state: z.string().trim().min(1, 'State is required'),
        postalCode: z.string().trim().min(1, 'Postal code is required'),
      }),
      location: z.object({
        type: z.literal('Point').default('Point'),
        coordinates: coordinatesSchema,
      }),
    }),
    preferredDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
      message: 'Invalid preferred date format',
    }),
    notes: z.string().max(500).optional().default(''),
  }),
});

export const updatePickupStatusSchema = z.object({
  body: z.object({
    status: z.enum([
      'accepted',
      'rejected',
      'scheduled',
      'collected',
      'processed',
      'cancelled',
    ]),
    actualWeightKg: z.number().min(0).optional(),
    note: z.string().max(500).optional().default(''),
  }),
});

export const cancelPickupSchema = z.object({
  body: z.object({
    note: z.string().max(500).optional().default('Cancelled by citizen'),
  }),
});

export const createBatchSchema = z.object({
  body: z.object({
    name: z.string().trim().max(100).optional(),
    requestIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid request ID')).min(1, 'At least one pickup request is required'),
    scheduledAt: z.string().refine((val) => !val || !isNaN(Date.parse(val)), {
      message: 'Invalid scheduled date format',
    }).optional(),
    notes: z.string().max(500).optional().default(''),
  }),
});

export const updateBatchRequestsSchema = z.object({
  body: z.object({
    requestIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid request ID')).min(1, 'At least one request ID is required'),
  }),
});

export const verifyCenterSchema = z.object({
  body: z.object({
    status: z.enum(['verified', 'rejected']),
    notes: z.string().max(500).optional().default(''),
  }),
});
