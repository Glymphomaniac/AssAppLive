import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  boolean,
  doublePrecision,
  text,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth + extended for ASSAPP)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // ASSAPP specific fields
  age: integer("age"),
  bio: text("bio"),
  tier: integer("tier").default(1).notNull(), // 1 = Guest, 2 = VIP, 3 = DarkStar
  verified: boolean("verified").default(false).notNull(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  status: varchar("status").default("offline"), // online, away, offline
  lastActive: timestamp("last_active").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  // Stripe integration
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  idVerificationStatus: varchar("id_verification_status").default("unverified"), // unverified, pending, verified, failed
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Matches table
export const matches = pgTable("matches", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId1: varchar("user_id_1").notNull().references(() => users.id, { onDelete: "cascade" }),
  userId2: varchar("user_id_2").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: varchar("status").default("pending").notNull(), // pending, accepted, rejected
  initiatedBy: varchar("initiated_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.userId1, table.userId2),
]);

export const insertMatchSchema = createInsertSchema(matches, {
  status: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;

// Messages table
export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  matchId: integer("match_id").notNull().references(() => matches.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMessageSchema = createInsertSchema(messages, {
  content: z.string(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Votes table (for BootyVote)
export const votes = pgTable("votes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  voterId: varchar("voter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetId: varchar("target_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  voteType: varchar("vote_type").notNull(), // fire, ice
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.voterId, table.targetId),
]);

export const insertVoteSchema = createInsertSchema(votes, {
  voteType: z.string(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  matchesInitiated: many(matches, { relationName: "initiator" }),
  matchesReceived: many(matches, { relationName: "receiver" }),
  messagesSent: many(messages),
  votesGiven: many(votes, { relationName: "voter" }),
  votesReceived: many(votes, { relationName: "target" }),
}));

export const matchesRelations = relations(matches, ({ one, many }) => ({
  user1: one(users, {
    fields: [matches.userId1],
    references: [users.id],
    relationName: "initiator",
  }),
  user2: one(users, {
    fields: [matches.userId2],
    references: [users.id],
    relationName: "receiver",
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  match: one(matches, {
    fields: [messages.matchId],
    references: [matches.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  voter: one(users, {
    fields: [votes.voterId],
    references: [users.id],
    relationName: "voter",
  }),
  target: one(users, {
    fields: [votes.targetId],
    references: [users.id],
    relationName: "target",
  }),
}));

// Theater Rooms table
export const theaterRooms = pgTable("theater_rooms", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }).default("general"), // general, movies, music, live, adult
  videoUrl: text("video_url"), // YouTube embed or video URL
  videoTitle: text("video_title"),
  isLive: boolean("is_live").default(false),
  hostId: varchar("host_id").references(() => users.id, { onDelete: "set null" }),
  maxUsers: integer("max_users").default(50),
  isPrivate: boolean("is_private").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterRoomSchema = createInsertSchema(theaterRooms, {
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  category: z.string().optional(),
  videoUrl: z.string().optional(),
  videoTitle: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterRoom = z.infer<typeof insertTheaterRoomSchema>;
export type TheaterRoom = typeof theaterRooms.$inferSelect;

// Theater Chat Messages table
export const theaterMessages = pgTable("theater_messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  roomId: integer("room_id").notNull().references(() => theaterRooms.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterMessageSchema = createInsertSchema(theaterMessages, {
  content: z.string().min(1).max(500),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterMessage = z.infer<typeof insertTheaterMessageSchema>;
export type TheaterMessage = typeof theaterMessages.$inferSelect;

// Theater Relations
export const theaterRoomsRelations = relations(theaterRooms, ({ one, many }) => ({
  host: one(users, {
    fields: [theaterRooms.hostId],
    references: [users.id],
  }),
  messages: many(theaterMessages),
}));

export const theaterMessagesRelations = relations(theaterMessages, ({ one }) => ({
  room: one(theaterRooms, {
    fields: [theaterMessages.roomId],
    references: [theaterRooms.id],
  }),
  user: one(users, {
    fields: [theaterMessages.userId],
    references: [users.id],
  }),
}));

// Pride Rooms table (LGBTQ+ community spaces)
export const prideRooms = pgTable("pride_rooms", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }).default("general"), // general, meetup, dating, support, celebration
  emoji: varchar("emoji", { length: 10 }).default("🏳️‍🌈"),
  hostId: varchar("host_id").references(() => users.id, { onDelete: "set null" }),
  maxUsers: integer("max_users").default(50),
  isPrivate: boolean("is_private").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPrideRoomSchema = createInsertSchema(prideRooms, {
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  category: z.string().optional(),
  emoji: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPrideRoom = z.infer<typeof insertPrideRoomSchema>;
export type PrideRoom = typeof prideRooms.$inferSelect;

// Pride Room Messages
export const prideMessages = pgTable("pride_messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  roomId: integer("room_id").notNull().references(() => prideRooms.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPrideMessageSchema = createInsertSchema(prideMessages, {
  content: z.string().min(1).max(500),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPrideMessage = z.infer<typeof insertPrideMessageSchema>;
export type PrideMessage = typeof prideMessages.$inferSelect;

// Pool Party Events table
export const poolEvents = pgTable("pool_events", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 200 }),
  eventDate: timestamp("event_date").notNull(),
  hostId: varchar("host_id").references(() => users.id, { onDelete: "set null" }),
  maxAttendees: integer("max_attendees").default(100),
  imageUrl: text("image_url"),
  isPrivate: boolean("is_private").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPoolEventSchema = createInsertSchema(poolEvents, {
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  location: z.string().optional(),
  eventDate: z.coerce.date(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPoolEvent = z.infer<typeof insertPoolEventSchema>;
export type PoolEvent = typeof poolEvents.$inferSelect;

// Pool Party Event Attendees
export const poolAttendees = pgTable("pool_attendees", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  eventId: integer("event_id").notNull().references(() => poolEvents.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  status: varchar("status").default("going").notNull(), // going, maybe, not_going
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.eventId, table.userId),
]);

export const insertPoolAttendeeSchema = createInsertSchema(poolAttendees, {
  status: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPoolAttendee = z.infer<typeof insertPoolAttendeeSchema>;
export type PoolAttendee = typeof poolAttendees.$inferSelect;

// Pool Party Attendee Votes (voting on fellow attendees)
export const poolVotes = pgTable("pool_votes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  eventId: integer("event_id").notNull().references(() => poolEvents.id, { onDelete: "cascade" }),
  voterId: varchar("voter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetId: varchar("target_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  voteType: varchar("vote_type").notNull(), // hot, not
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.eventId, table.voterId, table.targetId),
]);

export const insertPoolVoteSchema = createInsertSchema(poolVotes, {
  voteType: z.string(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPoolVote = z.infer<typeof insertPoolVoteSchema>;
export type PoolVote = typeof poolVotes.$inferSelect;

// Access Passes table (for 24hr All Access Pass)
export const accessPasses = pgTable("access_passes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  passType: varchar("pass_type").notNull(), // "24hr_all_access"
  stripeSessionId: varchar("stripe_session_id"),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const insertAccessPassSchema = createInsertSchema(accessPasses).omit({
  id: true,
});
export type InsertAccessPass = z.infer<typeof insertAccessPassSchema>;
export type AccessPass = typeof accessPasses.$inferSelect;

// Pride Relations
export const prideRoomsRelations = relations(prideRooms, ({ one, many }) => ({
  host: one(users, {
    fields: [prideRooms.hostId],
    references: [users.id],
  }),
  messages: many(prideMessages),
}));

export const prideMessagesRelations = relations(prideMessages, ({ one }) => ({
  room: one(prideRooms, {
    fields: [prideMessages.roomId],
    references: [prideRooms.id],
  }),
  user: one(users, {
    fields: [prideMessages.userId],
    references: [users.id],
  }),
}));

// Pool Party Relations
export const poolEventsRelations = relations(poolEvents, ({ one, many }) => ({
  host: one(users, {
    fields: [poolEvents.hostId],
    references: [users.id],
  }),
  attendees: many(poolAttendees),
  votes: many(poolVotes),
}));

export const poolAttendeesRelations = relations(poolAttendees, ({ one }) => ({
  event: one(poolEvents, {
    fields: [poolAttendees.eventId],
    references: [poolEvents.id],
  }),
  user: one(users, {
    fields: [poolAttendees.userId],
    references: [users.id],
  }),
}));

export const poolVotesRelations = relations(poolVotes, ({ one }) => ({
  event: one(poolEvents, {
    fields: [poolVotes.eventId],
    references: [poolEvents.id],
  }),
  voter: one(users, {
    fields: [poolVotes.voterId],
    references: [users.id],
  }),
  target: one(users, {
    fields: [poolVotes.targetId],
    references: [users.id],
  }),
}));
