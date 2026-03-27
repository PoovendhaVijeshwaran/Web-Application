import { pgTable, text, timestamp, integer, numeric, boolean, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./auth";

export const subscriptionsTable = pgTable("subscriptions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  plan: text("plan").notNull().default("monthly"),
  status: text("status").notNull().default("inactive"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  stripeCustomerId: text("stripe_customer_id"),
  currentPeriodStart: timestamp("current_period_start", { withTimezone: true }),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const golfScoresTable = pgTable("golf_scores", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  score: integer("score").notNull(),
  playedAt: timestamp("played_at", { withTimezone: true }).notNull(),
  course: text("course"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const charitiesTable = pgTable("charities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  imageUrl: text("image_url"),
  website: text("website"),
  totalRaised: numeric("total_raised", { precision: 10, scale: 2 }).notNull().default("0"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const userCharitySelectionsTable = pgTable("user_charity_selections", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  charityId: integer("charity_id").notNull().references(() => charitiesTable.id),
  donationPercentage: numeric("donation_percentage", { precision: 5, scale: 2 }).notNull().default("10"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const drawsTable = pgTable("draws", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  month: text("month").notNull(),
  year: integer("year").notNull(),
  status: text("status").notNull().default("pending"),
  jackpotAmount: numeric("jackpot_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  prizePool: numeric("prize_pool", { precision: 10, scale: 2 }).notNull().default("0"),
  winningNumbers: text("winning_numbers"),
  rolloverAmount: numeric("rollover_amount", { precision: 10, scale: 2 }).notNull().default("0"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const drawEntriesTable = pgTable("draw_entries", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  drawId: integer("draw_id").notNull().references(() => drawsTable.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  numbers: text("numbers").notNull(),
  matchCount: integer("match_count"),
  prizeAmount: numeric("prize_amount", { precision: 10, scale: 2 }),
  isWinner: boolean("is_winner").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const winnersTable = pgTable("winners", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  drawEntryId: integer("draw_entry_id").notNull().references(() => drawEntriesTable.id),
  userId: varchar("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  matchType: text("match_type").notNull(),
  prizeAmount: numeric("prize_amount", { precision: 10, scale: 2 }).notNull(),
  paymentStatus: text("payment_status").notNull().default("pending"),
  proofUrl: text("proof_url"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  verifiedBy: varchar("verified_by"),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptionsTable);
export const insertGolfScoreSchema = createInsertSchema(golfScoresTable);
export const insertCharitySchema = createInsertSchema(charitiesTable);
export const insertDrawSchema = createInsertSchema(drawsTable);
export const insertDrawEntrySchema = createInsertSchema(drawEntriesTable);
export const insertWinnerSchema = createInsertSchema(winnersTable);

export type Subscription = typeof subscriptionsTable.$inferSelect;
export type GolfScore = typeof golfScoresTable.$inferSelect;
export type Charity = typeof charitiesTable.$inferSelect;
export type UserCharitySelection = typeof userCharitySelectionsTable.$inferSelect;
export type Draw = typeof drawsTable.$inferSelect;
export type DrawEntry = typeof drawEntriesTable.$inferSelect;
export type Winner = typeof winnersTable.$inferSelect;

export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type InsertGolfScore = z.infer<typeof insertGolfScoreSchema>;
export type InsertCharity = z.infer<typeof insertCharitySchema>;
export type InsertDraw = z.infer<typeof insertDrawSchema>;
