import { sql } from 'drizzle-orm';
import { pgTable, text, uuid, timestamp, integer, numeric, jsonb, date, boolean, index, uniqueIndex, check } from 'drizzle-orm/pg-core';
import type catalog from '../../data/greedy-adventures.json';
const createdAt = () => timestamp('created_at', { withTimezone: true }).defaultNow().notNull();

export const destinations = pgTable('destinations', {
  slug: text('slug').primaryKey(), name: text('name').notNull(), country: text('country'), countryCode: text('country_code'),
  altitudeFt: integer('altitude_ft'), startingPriceDisplay: text('starting_price_display'), heroImageUrl: text('hero_image_url').notNull(),
  sourceUrl: text('source_url').notNull(), verifiedAt: date('verified_at').notNull(),
  data: jsonb('data').$type<(typeof catalog.destinations)[number]>().notNull(),
  // Additional verified content stays in this table rather than introducing extra entities.
  catalogContent: jsonb('catalog_content').$type<Omit<typeof catalog, 'destinations' | 'packages'>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
export const packages = pgTable('packages', {
  id: text('id').primaryKey(), destinationSlug: text('destination_slug').notNull().references(() => destinations.slug),
  title: text('title').notNull(), category: text('category', { enum: ['tandem','course'] }).notNull(), duration: text('duration'),
  altitudeFt: integer('altitude_ft'), freefallSeconds: integer('freefall_seconds'), priceAmount: numeric('price_amount', { precision: 12, scale: 2 }).notNull(),
  currency: text('currency').notNull(), priceDisplay: text('price_display').notNull(), inclusions: jsonb('inclusions').$type<string[]>().notNull(),
  imageUrl: text('image_url'), videoUrl: text('video_url'), isFirstTimerFriendly: boolean('is_first_timer_friendly'),
  sourceUrl: text('source_url').notNull(), verifiedAt: date('verified_at').notNull(), data: jsonb('data').$type<(typeof catalog.packages)[number]>().notNull(),
}, t => [index('packages_destination_idx').on(t.destinationSlug),check('packages_category_check',sql`${t.category} in ('tandem','course')`),check('packages_price_check',sql`${t.priceAmount} > 0`),check('packages_currency_check',sql`${t.currency} in ('THB','AED','INR','USD')`)]);
export const chatSessions = pgTable('chat_sessions', {
  id: uuid('id').primaryKey().defaultRandom(), userAgent: text('user_agent'), sessionTokenHash: text('session_token_hash'), createdAt: createdAt(),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }).defaultNow().notNull(),
},t=>[uniqueIndex('session_token_unique').on(t.sessionTokenHash)]);
export const chatMessages = pgTable('chat_messages', {
  id: uuid('id').primaryKey().defaultRandom(), sessionId: uuid('session_id').notNull().references(()=>chatSessions.id),
  clientMessageId: text('client_message_id').notNull(), role: text('role').notNull(), content: text('content'), parts: jsonb('parts').$type<unknown[]>().notNull(), createdAt: createdAt(),
},t=>[index('messages_session_time_idx').on(t.sessionId,t.createdAt),uniqueIndex('messages_session_client_unique').on(t.sessionId,t.clientMessageId),check('message_role_check',sql`${t.role} in ('user','assistant','system','tool')`)]);
export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(), sessionId: uuid('session_id').notNull().references(()=>chatSessions.id), packageId: text('package_id').notNull().references(()=>packages.id),
  packageTitle: text('package_title').notNull(), destination: text('destination').notNull(), priceDisplay: text('price_display').notNull(), jumpDate: date('jump_date').notNull(),
  jumpersCount: integer('jumpers_count').notNull(), customerName: text('customer_name').notNull(), customerPhone: text('customer_phone').notNull(),
  status: text('status', { enum: ['confirmed','cancelled'] }).notNull(), confirmedAt: timestamp('confirmed_at', { withTimezone:true }).notNull(), idempotencyKey: text('idempotency_key').notNull(),
},t=>[index('bookings_session_idx').on(t.sessionId),uniqueIndex('booking_confirmation_unique').on(t.sessionId,t.idempotencyKey),check('booking_status_check',sql`${t.status} in ('confirmed','cancelled')`),check('booking_jumpers_check',sql`${t.jumpersCount} > 0`)]);
export const callbackRequests = pgTable('callback_requests', {
  id: uuid('id').primaryKey().defaultRandom(), sessionId: uuid('session_id').notNull().references(()=>chatSessions.id), customerName: text('customer_name').notNull(), customerPhone: text('customer_phone').notNull(),
  unansweredQuestion: text('unanswered_question').notNull(), status: text('status').default('pending').notNull(), idempotencyKey: text('idempotency_key').notNull(), createdAt: createdAt(),
},t=>[index('callbacks_session_time_idx').on(t.sessionId,t.createdAt),uniqueIndex('callback_submission_unique').on(t.sessionId,t.idempotencyKey),check('callback_status_check',sql`${t.status} in ('pending','contacted','closed')`)]);
export const llmUsageLogs = pgTable('llm_usage_logs', {
  id: uuid('id').primaryKey().defaultRandom(), sessionId: uuid('session_id').notNull().references(()=>chatSessions.id), messageId: uuid('message_id').references(()=>chatMessages.id),
  modelId: text('model_id').notNull(), promptTokens: integer('prompt_tokens'), completionTokens: integer('completion_tokens'), cachedTokens: integer('cached_tokens'), totalTokens: integer('total_tokens'),
  estimatedCostUsd: numeric('estimated_cost_usd',{precision:18,scale:10}), latencyMs: integer('latency_ms'), finishReason: text('finish_reason'), toolsInvoked: jsonb('tools_invoked').$type<string[]>(), errorMessage: text('error_message'), createdAt: createdAt(),
},t=>[index('usage_session_time_idx').on(t.sessionId,t.createdAt)]);
