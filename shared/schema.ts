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
  photoUrl: varchar("photo_url"), // ASSAPP profile photo
  // ASSAPP specific fields
  age: integer("age"),
  bio: text("bio"),
  tier: integer("tier").default(1).notNull(), // 1 = Guest, 2 = The Taint (VIP), 3 = Just The Tip (DarkStar Verified)
  verified: boolean("verified").default(false).notNull(),
  verificationPending: boolean("verification_pending").default(false),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  status: varchar("status").default("offline"), // online, away, offline
  isPride: boolean("is_pride").default(false), // member of Pride community
  lastActive: timestamp("last_active").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

// Pool Party Attendees table
export const poolPartyAttendees = pgTable("pool_party_attendees", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  imageUrl: text("image_url"),
  isPride: boolean("is_pride").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPoolPartyAttendeeSchema = createInsertSchema(poolPartyAttendees, {
  name: z.string().min(1).max(100),
  imageUrl: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPoolPartyAttendee = z.infer<typeof insertPoolPartyAttendeeSchema>;
export type PoolPartyAttendee = typeof poolPartyAttendees.$inferSelect;

// Pool Party Votes table
export const poolPartyVotes = pgTable("pool_party_votes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  voterId: varchar("voter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  attendeeId: integer("attendee_id").notNull().references(() => poolPartyAttendees.id, { onDelete: "cascade" }),
  voteCount: integer("vote_count").default(1).notNull(), // 1 for The Taint, 2 for Just The Tip
  isPride: boolean("is_pride").default(false),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.voterId, table.attendeeId, table.isPride),
]);

export const insertPoolPartyVoteSchema = createInsertSchema(poolPartyVotes, {
  voteCount: z.number().min(1).max(2),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPoolPartyVote = z.infer<typeof insertPoolPartyVoteSchema>;
export type PoolPartyVote = typeof poolPartyVotes.$inferSelect;

// Pool Party Suggestions table
export const poolPartySuggestions = pgTable("pool_party_suggestions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  isPride: boolean("is_pride").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPoolPartySuggestionSchema = createInsertSchema(poolPartySuggestions, {
  content: z.string().min(1).max(500),
}).omit({
  id: true,
  createdAt: true,
});
export type InsertPoolPartySuggestion = z.infer<typeof insertPoolPartySuggestionSchema>;
export type PoolPartySuggestion = typeof poolPartySuggestions.$inferSelect;

// DarkStar Verification Requests table
export const verificationRequests = pgTable("verification_requests", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  username: varchar("username", { length: 100 }).notNull(),
  imageData: text("image_data"), // Base64 encoded image
  status: varchar("status").default("pending").notNull(), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

export const insertVerificationRequestSchema = createInsertSchema(verificationRequests, {
  username: z.string().min(1).max(100),
  imageData: z.string().optional(),
}).omit({
  id: true,
  createdAt: true,
  reviewedAt: true,
});
export type InsertVerificationRequest = z.infer<typeof insertVerificationRequestSchema>;
export type VerificationRequest = typeof verificationRequests.$inferSelect;

// Pool Party Relations
export const poolPartyAttendeesRelations = relations(poolPartyAttendees, ({ one, many }) => ({
  user: one(users, {
    fields: [poolPartyAttendees.userId],
    references: [users.id],
  }),
  votes: many(poolPartyVotes),
}));

export const poolPartyVotesRelations = relations(poolPartyVotes, ({ one }) => ({
  voter: one(users, {
    fields: [poolPartyVotes.voterId],
    references: [users.id],
  }),
  attendee: one(poolPartyAttendees, {
    fields: [poolPartyVotes.attendeeId],
    references: [poolPartyAttendees.id],
  }),
}));

export const poolPartySuggestionsRelations = relations(poolPartySuggestions, ({ one }) => ({
  user: one(users, {
    fields: [poolPartySuggestions.userId],
    references: [users.id],
  }),
}));

export const verificationRequestsRelations = relations(verificationRequests, ({ one }) => ({
  user: one(users, {
    fields: [verificationRequests.userId],
    references: [users.id],
  }),
}));
