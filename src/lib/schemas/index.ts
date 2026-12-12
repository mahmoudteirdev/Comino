import { z } from 'zod';

/* Input schemas for the Server Actions.

   A Server Action is a public HTTP endpoint. Its arguments are untrusted no
   matter how the UI happens to call it, so every action parses its input here
   before touching the database. The same schemas back client-side validation,
   which keeps one definition of "valid" rather than two that drift.

   Zod 4 conventions: `z.email()` rather than the deprecated
   `z.string().email()`, and `error` rather than `message`. */

/** Trip and place ids are the prototype's own slugs. */
const slug = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9-]+$/, { error: 'Not a valid id' });

const uuid = z.uuid({ error: 'Not a valid id' });

/* Free text the user types. Trimmed, length-capped so a single request cannot
   write a megabyte into a chat row. Deliberately NOT sanitised for HTML: React
   escapes on render, and stripping tags here would corrupt legitimate text like
   "cost < €500". */
const body = (max: number) => z.string().trim().min(1, { error: 'Cannot be empty' }).max(max);

export const submitRequestSchema = z.object({
  tripId: slug,
  note: body(2_000),
  emergencyContact: z.string().trim().max(120).optional(),
  emergencyPhone: z.string().trim().max(40).optional(),
  passportCountry: z.string().trim().max(80).optional(),
  insuranceDocUrl: z.string().trim().max(500).optional(),
  referralCode: z.string().trim().max(40).optional(),
  /* The consent checkbox on the request form. Enforced server-side too: the
     client can be bypassed, and this is a physical-placement acknowledgement. */
  acceptedSafetyNotes: z.literal(true, {
    error: 'You must confirm you have read the safety notes',
  }),
});

export const resolveRequestSchema = z.object({
  requestId: uuid,
  approved: z.boolean(),
});

export const sendMessageSchema = z.object({
  tripId: slug,
  body: body(4_000),
});

export const addCommentSchema = z.object({
  routeId: slug,
  body: body(2_000),
});

export const postUpdateSchema = z.object({
  tripId: slug,
  body: body(4_000),
});

export const confirmRouteSchema = z.object({
  tripId: slug,
  routeId: slug,
});

export const togglePackSchema = z.object({
  itemId: slug,
  checked: z.boolean(),
});

export const checkInSchema = z.object({
  tripId: slug,
  day: z.int().min(1).max(365),
});

export const payDepositSchema = z.object({
  tripId: slug,
});

export const togglePlanSchema = z.object({
  placeId: slug,
});

export const movePlanDaySchema = z.object({
  placeId: slug,
  /* The planner UI offers four day buckets. Delta rather than an absolute day so
     the action clamps rather than trusting the client's arithmetic. */
  delta: z.union([z.literal(-1), z.literal(1)]),
});

export const toggleFavoriteSchema = z.object({
  placeId: slug,
});

export const proposeItinerarySchema = z.object({
  tripId: slug,
});

export const submitReviewSchema = z.object({
  tripId: slug,
  rating: z.int().min(1).max(5),
  body: body(4_000),
  photoUrls: z.array(z.string().trim().max(500)).max(6).optional(),
});

export const moderateReviewSchema = z.object({
  reviewId: uuid,
  action: z.enum(['approve', 'remove', 'keep']),
  reason: z.string().trim().max(500).optional(),
});

export const openDmSchema = z.object({
  withUserId: uuid,
});

export const sendDmSchema = z.object({
  threadId: uuid,
  body: body(4_000),
});

export const updatePreferencesSchema = z.object({
  interests: z.array(z.string().trim().max(40)).max(20).optional(),
  ageBand: z.string().trim().max(20).optional(),
  tripType: z.string().trim().max(20).optional(),
  notifyRequests: z.boolean().optional(),
  notifyMessages: z.boolean().optional(),
  notifyRoute: z.boolean().optional(),
  notifyMarketing: z.boolean().optional(),
});

export const advanceListingSchema = z.object({
  tripId: slug,
});

export const publishTripSchema = z.object({
  tripId: slug,
});

export const createTripSchema = z.object({
  title: z.string().trim().min(3).max(80),
  destination: z.string().trim().min(2).max(80),
  type: z.string().trim().min(2).max(40),
  days: z.coerce.number().int().min(1).max(90),
  groupSize: z.coerce.number().int().min(1).max(50),
  /* Contribution in whole euros; stored as cents. */
  contribution: z.coerce.number().int().min(0).max(100_000),
  description: z.string().trim().min(10).max(4_000),
  startDate: z.string().trim().max(40).optional(),
  effort: z.enum(['Easy', 'Moderate', 'Challenging']).optional(),
  coverUrl: z.string().trim().max(500).optional(),
  about1: z.string().trim().max(4_000).optional(),
  about2: z.string().trim().max(4_000).optional(),
  datesLabel: z.string().trim().max(80).optional(),
  agesLabel: z.string().trim().max(80).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
});

export const registerUserSchema = z.object({
  name: z.string().trim().min(2, { error: 'Enter your full name' }).max(80),
  email: z.email({ error: 'Enter a valid email address' }),
  password: z.string().min(8, { error: 'Password must be at least 8 characters' }).max(100),
  home: z.string().trim().max(80).optional(),
  interests: z.array(z.string().trim().max(40)).max(20).optional(),
  ageBand: z.string().trim().max(20).optional(),
  tripType: z.string().trim().max(20).optional(),
  referralCode: z.string().trim().max(40).optional(),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16).max(128),
  newPassword: z.string().min(8, { error: 'New password must be at least 8 characters' }).max(100),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  home: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(400).optional(),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, { error: 'Enter your current password' }),
  newPassword: z.string().min(8, { error: 'New password must be at least 8 characters' }).max(100),
});

export const toggleSaveTripSchema = z.object({
  tripId: slug,
});

export const toggleRouteVoteSchema = z.object({
  routeId: slug,
});

export const addGroupMediaSchema = z.object({
  tripId: slug,
  url: z.string().trim().min(1).max(500),
  caption: z.string().trim().max(200).optional(),
  kind: z.enum(['image', 'video']).optional(),
});

export const addExpenseSchema = z.object({
  tripId: slug,
  label: body(120),
  amountEuros: z.coerce.number().positive().max(50_000),
  spentOn: z.string().trim().max(40).optional(),
});

export const settleExpenseSchema = z.object({
  tripId: slug,
  toUserId: uuid,
  amountEuros: z.coerce.number().positive().max(50_000),
  note: z.string().trim().max(200).optional(),
});

export const triggerSosSchema = z.object({
  tripId: slug,
  note: z.string().trim().max(500).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
});

export const createPlaceSchema = z.object({
  cityId: slug,
  name: z.string().trim().min(2).max(80),
  cat: z.enum(['Beach', 'Landmark', 'Market', 'Museum', 'Nature', 'Viewpoint']),
  blurb: body(400),
});

export const submitOrgKycSchema = z.object({
  orgId: slug,
  registrationNumber: z.string().trim().min(3).max(80),
  registrationDocUrl: z.string().trim().min(1).max(500),
});

export const updateOrgStatusSchema = z.object({
  orgId: slug,
  status: z.enum(['Verified', 'Review', 'Suspended']),
  kycNotes: z.string().trim().max(400).optional(),
});

export type SubmitRequestInput = z.infer<typeof submitRequestSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type SubmitReviewInput = z.infer<typeof submitReviewSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
