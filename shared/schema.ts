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
  // Trust & Invite system
  invitedById: varchar("invited_by_id"),
  inviteTrustScore: integer("invite_trust_score").default(100).notNull(), // 0-100, affects invite privileges
  trustScore: integer("trust_score").default(20).notNull(), // 0-100 composite trust score
  trustTier: varchar("trust_tier").default("basic").notNull(), // basic, verified, gold
  invitesRemaining: integer("invites_remaining").default(3).notNull(),
  invitesResetAt: timestamp("invites_reset_at").defaultNow(),
  // Alumni status & Free tier logic
  isAlumni: boolean("is_alumni").default(false).notNull(),
  alumniStatusGrantedAt: timestamp("alumni_status_granted_at"),
  // Verification proofs
  photoVerified: boolean("photo_verified").default(false).notNull(),
  photoVerifiedAt: timestamp("photo_verified_at"),
  selfieImageUrl: varchar("selfie_image_url"),
  ageVerified: boolean("age_verified").default(false).notNull(),
  workEmailVerified: boolean("work_email_verified").default(false).notNull(),
  workEmailDomain: varchar("work_email_domain"),
  peerAttestations: integer("peer_attestations").default(0).notNull(),
  eventVerified: boolean("event_verified").default(false).notNull(),
  // Safety metrics
  reportCount: integer("report_count").default(0).notNull(),
  blockCount: integer("block_count").default(0).notNull(),
  shadowBanned: boolean("shadow_banned").default(false).notNull(),
});

// Invite codes table
export const inviteCodes = pgTable("invite_codes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  code: varchar("code").unique().notNull(),
  createdById: varchar("created_by_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  usedById: varchar("used_by_id").references(() => users.id, { onDelete: "set null" }),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  codeType: varchar("code_type").default("standard").notNull(), // standard, event, partner
  domain: varchar("domain"), // for domain-scoped codes (e.g., @college.edu)
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInviteCodeSchema = createInsertSchema(inviteCodes).omit({
  id: true,
  usedById: true,
  usedAt: true,
  createdAt: true,
});
export type InsertInviteCode = z.infer<typeof insertInviteCodeSchema>;
export type InviteCode = typeof inviteCodes.$inferSelect;

// Verification proofs table (for optional proofs history)
export const verificationProofs = pgTable("verification_proofs", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  proofType: varchar("proof_type").notNull(), // photo_liveness, age_doc, work_email, peer_attestation, event_checkin
  status: varchar("status").default("pending").notNull(), // pending, verified, expired, revoked
  verifiedAt: timestamp("verified_at"),
  expiresAt: timestamp("expires_at"),
  metadata: jsonb("metadata"), // store proof-specific data (domain, event name, etc.)
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVerificationProofSchema = createInsertSchema(verificationProofs).omit({
  id: true,
  verifiedAt: true,
  createdAt: true,
});
export type InsertVerificationProof = z.infer<typeof insertVerificationProofSchema>;
export type VerificationProof = typeof verificationProofs.$inferSelect;

// Peer attestations table
export const peerAttestations = pgTable("peer_attestations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  attesterId: varchar("attester_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetId: varchar("target_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  attestationType: varchar("attestation_type").default("know_irl").notNull(), // know_irl, verified_identity
  weight: doublePrecision("weight").default(1.0).notNull(), // weighted by attester's trust score
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.attesterId, table.targetId),
]);

export const insertPeerAttestationSchema = createInsertSchema(peerAttestations).omit({
  id: true,
  createdAt: true,
});
export type InsertPeerAttestation = z.infer<typeof insertPeerAttestationSchema>;
export type PeerAttestation = typeof peerAttestations.$inferSelect;

// Block/Report table
export const reports = pgTable("reports", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  reporterId: varchar("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetId: varchar("target_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  reason: varchar("reason").notNull(), // harassment, fake_profile, spam, inappropriate_content, scam, other
  description: text("description"),
  status: varchar("status").default("pending").notNull(), // pending, reviewed, resolved, dismissed
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReportSchema = createInsertSchema(reports).omit({
  id: true,
  status: true,
  createdAt: true,
});
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;

// Blocks table
export const blocks = pgTable("blocks", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  blockerId: varchar("blocker_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  blockedId: varchar("blocked_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.blockerId, table.blockedId),
]);

export const insertBlockSchema = createInsertSchema(blocks).omit({
  id: true,
  createdAt: true,
});
export type InsertBlock = z.infer<typeof insertBlockSchema>;
export type Block = typeof blocks.$inferSelect;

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

export const insertMatchSchema = createInsertSchema(matches).omit({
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

export const insertMessageSchema = createInsertSchema(messages).omit({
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

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;

// Game scores table
export const gameScores = pgTable("game_scores", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  gameType: varchar("game_type").notNull(), // quick_match, hot_streak, vibe_check
  score: integer("score").notNull(),
  highScore: integer("high_score").default(0).notNull(),
  gamesPlayed: integer("games_played").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.gameType),
]);

export const insertGameScoreSchema = createInsertSchema(gameScores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertGameScore = z.infer<typeof insertGameScoreSchema>;
export type GameScore = typeof gameScores.$inferSelect;

// Achievements table
export const achievements = pgTable("achievements", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  achievementType: varchar("achievement_type").notNull(), // first_game, streak_5, perfect_match, etc.
  unlockedAt: timestamp("unlocked_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.achievementType),
]);

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  unlockedAt: true,
});
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Achievement = typeof achievements.$inferSelect;

// Elite tier applications (Just the Tip - invite only)
export const eliteApplications = pgTable("elite_applications", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  darkstarPhotoUrl: text("darkstar_photo_url").notNull(), // Photo submission for DarkStar scanner (base64 or URL)
  scanScore: integer("scan_score"), // DarkStar scanner score (0-100)
  status: varchar("status").default("scanning").notNull(), // scanning, pending, approved, rejected
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: varchar("reviewed_by").references(() => users.id, { onDelete: "set null" }),
  reviewNotes: text("review_notes"),
  canReapplyAt: timestamp("can_reapply_at"), // 72 hours after rejection
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEliteApplicationSchema = createInsertSchema(eliteApplications).omit({
  id: true,
  status: true,
  scanScore: true,
  reviewedAt: true,
  reviewedBy: true,
  reviewNotes: true,
  canReapplyAt: true,
  createdAt: true,
});
export type InsertEliteApplication = z.infer<typeof insertEliteApplicationSchema>;
export type EliteApplication = typeof eliteApplications.$inferSelect;

// Pool party nominations and voting (for non-elite tiers)
export const poolPartyNominations = pgTable("pool_party_nominations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
  nominatedAt: timestamp("nominated_at").defaultNow(),
  votingEndsAt: timestamp("voting_ends_at").notNull(), // e.g., 48 hours after nomination
  status: varchar("status").default("voting").notNull(), // voting, approved, rejected
  voteCountYes: integer("vote_count_yes").default(0).notNull(),
  voteCountNo: integer("vote_count_no").default(0).notNull(),
  resultAt: timestamp("result_at"),
});

export const insertPoolPartyNominationSchema = createInsertSchema(poolPartyNominations).omit({
  id: true,
  nominatedAt: true,
  status: true,
  voteCountYes: true,
  voteCountNo: true,
  resultAt: true,
});
export type InsertPoolPartyNomination = z.infer<typeof insertPoolPartyNominationSchema>;
export type PoolPartyNomination = typeof poolPartyNominations.$inferSelect;

// Pool party votes
export const poolPartyVotes = pgTable("pool_party_votes", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  nominationId: integer("nomination_id").notNull().references(() => poolPartyNominations.id, { onDelete: "cascade" }),
  voterId: varchar("voter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  voteType: varchar("vote_type").notNull(), // yes, no
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.nominationId, table.voterId),
]);

export const insertPoolPartyVoteSchema = createInsertSchema(poolPartyVotes).omit({
  id: true,
  createdAt: true,
});
export type InsertPoolPartyVote = z.infer<typeof insertPoolPartyVoteSchema>;
export type PoolPartyVote = typeof poolPartyVotes.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  gameScores: many(gameScores),
  achievements: many(achievements),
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

export const gameScoresRelations = relations(gameScores, ({ one }) => ({
  user: one(users, {
    fields: [gameScores.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));

export const inviteCodesRelations = relations(inviteCodes, ({ one }) => ({
  creator: one(users, {
    fields: [inviteCodes.createdById],
    references: [users.id],
    relationName: "inviteCreator",
  }),
  usedBy: one(users, {
    fields: [inviteCodes.usedById],
    references: [users.id],
    relationName: "inviteUser",
  }),
}));

export const verificationProofsRelations = relations(verificationProofs, ({ one }) => ({
  user: one(users, {
    fields: [verificationProofs.userId],
    references: [users.id],
  }),
}));

export const peerAttestationsRelations = relations(peerAttestations, ({ one }) => ({
  attester: one(users, {
    fields: [peerAttestations.attesterId],
    references: [users.id],
    relationName: "attester",
  }),
  target: one(users, {
    fields: [peerAttestations.targetId],
    references: [users.id],
    relationName: "attestationTarget",
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
    relationName: "reporter",
  }),
  target: one(users, {
    fields: [reports.targetId],
    references: [users.id],
    relationName: "reportTarget",
  }),
}));

export const blocksRelations = relations(blocks, ({ one }) => ({
  blocker: one(users, {
    fields: [blocks.blockerId],
    references: [users.id],
    relationName: "blocker",
  }),
  blocked: one(users, {
    fields: [blocks.blockedId],
    references: [users.id],
    relationName: "blocked",
  }),
}));

export const eliteApplicationsRelations = relations(eliteApplications, ({ one }) => ({
  user: one(users, {
    fields: [eliteApplications.userId],
    references: [users.id],
  }),
  reviewer: one(users, {
    fields: [eliteApplications.reviewedBy],
    references: [users.id],
    relationName: "applicationReviewer",
  }),
}));

export const poolPartyNominationsRelations = relations(poolPartyNominations, ({ one, many }) => ({
  user: one(users, {
    fields: [poolPartyNominations.userId],
    references: [users.id],
  }),
  votes: many(poolPartyVotes),
}));

export const poolPartyVotesRelations = relations(poolPartyVotes, ({ one }) => ({
  nomination: one(poolPartyNominations, {
    fields: [poolPartyVotes.nominationId],
    references: [poolPartyNominations.id],
  }),
  voter: one(users, {
    fields: [poolPartyVotes.voterId],
    references: [users.id],
  }),
}));

// Profile photos table (for multiple photos per user)
export const profilePhotos = pgTable("profile_photos", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isMain: boolean("is_main").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProfilePhotoSchema = createInsertSchema(profilePhotos).omit({
  id: true,
  createdAt: true,
});
export type InsertProfilePhoto = z.infer<typeof insertProfilePhotoSchema>;
export type ProfilePhoto = typeof profilePhotos.$inferSelect;

export const profilePhotosRelations = relations(profilePhotos, ({ one }) => ({
  user: one(users, {
    fields: [profilePhotos.userId],
    references: [users.id],
  }),
}));

// Theater rooms table
export const theaterRooms = pgTable("theater_rooms", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon").default("users"),
  isPrivate: boolean("is_private").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterRoomSchema = createInsertSchema(theaterRooms).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterRoom = z.infer<typeof insertTheaterRoomSchema>;
export type TheaterRoom = typeof theaterRooms.$inferSelect;

// Theater messages table
export const theaterMessages = pgTable("theater_messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  roomId: integer("room_id").notNull().references(() => theaterRooms.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  mediaUrl: varchar("media_url"),
  mediaType: varchar("media_type"), // "image" or "video"
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterMessageSchema = createInsertSchema(theaterMessages).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterMessage = z.infer<typeof insertTheaterMessageSchema>;
export type TheaterMessage = typeof theaterMessages.$inferSelect;

export const theaterRoomsRelations = relations(theaterRooms, ({ many }) => ({
  messages: many(theaterMessages),
}));

export const theaterMessagesRelations = relations(theaterMessages, ({ one }) => ({
  room: one(theaterRooms, {
    fields: [theaterMessages.roomId],
    references: [theaterRooms.id],
  }),
  sender: one(users, {
    fields: [theaterMessages.senderId],
    references: [users.id],
  }),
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

export const gameScoresRelations = relations(gameScores, ({ one }) => ({
  user: one(users, {
    fields: [gameScores.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));

export const inviteCodesRelations = relations(inviteCodes, ({ one }) => ({
  creator: one(users, {
    fields: [inviteCodes.createdById],
    references: [users.id],
    relationName: "inviteCreator",
  }),
  usedBy: one(users, {
    fields: [inviteCodes.usedById],
    references: [users.id],
    relationName: "inviteUser",
  }),
}));

export const verificationProofsRelations = relations(verificationProofs, ({ one }) => ({
  user: one(users, {
    fields: [verificationProofs.userId],
    references: [users.id],
  }),
}));

export const peerAttestationsRelations = relations(peerAttestations, ({ one }) => ({
  attester: one(users, {
    fields: [peerAttestations.attesterId],
    references: [users.id],
    relationName: "attester",
  }),
  target: one(users, {
    fields: [peerAttestations.targetId],
    references: [users.id],
    relationName: "attestationTarget",
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
    relationName: "reporter",
  }),
  target: one(users, {
    fields: [reports.targetId],
    references: [users.id],
    relationName: "reportTarget",
  }),
}));

export const blocksRelations = relations(blocks, ({ one }) => ({
  blocker: one(users, {
    fields: [blocks.blockerId],
    references: [users.id],
    relationName: "blocker",
  }),
  blocked: one(users, {
    fields: [blocks.blockedId],
    references: [users.id],
    relationName: "blocked",
  }),
}));

export const eliteApplicationsRelations = relations(eliteApplications, ({ one }) => ({
  user: one(users, {
    fields: [eliteApplications.userId],
    references: [users.id],
  }),
  reviewer: one(users, {
    fields: [eliteApplications.reviewedBy],
    references: [users.id],
    relationName: "applicationReviewer",
  }),
}));

export const poolPartyNominationsRelations = relations(poolPartyNominations, ({ one, many }) => ({
  user: one(users, {
    fields: [poolPartyNominations.userId],
    references: [users.id],
  }),
  votes: many(poolPartyVotes),
}));

export const poolPartyVotesRelations = relations(poolPartyVotes, ({ one }) => ({
  nomination: one(poolPartyNominations, {
    fields: [poolPartyVotes.nominationId],
    references: [poolPartyNominations.id],
  }),
  voter: one(users, {
    fields: [poolPartyVotes.voterId],
    references: [users.id],
  }),
}));

// Profile photos table (for multiple photos per user)
export const profilePhotos = pgTable("profile_photos", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isMain: boolean("is_main").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProfilePhotoSchema = createInsertSchema(profilePhotos).omit({
  id: true,
  createdAt: true,
});
export type InsertProfilePhoto = z.infer<typeof insertProfilePhotoSchema>;
export type ProfilePhoto = typeof profilePhotos.$inferSelect;

export const profilePhotosRelations = relations(profilePhotos, ({ one }) => ({
  user: one(users, {
    fields: [profilePhotos.userId],
    references: [users.id],
  }),
}));

// Theater rooms table
export const theaterRooms = pgTable("theater_rooms", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon").default("users"),
  isPrivate: boolean("is_private").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterRoomSchema = createInsertSchema(theaterRooms).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterRoom = z.infer<typeof insertTheaterRoomSchema>;
export type TheaterRoom = typeof theaterRooms.$inferSelect;

// Theater messages table
export const theaterMessages = pgTable("theater_messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  roomId: integer("room_id").notNull().references(() => theaterRooms.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  mediaUrl: varchar("media_url"),
  mediaType: varchar("media_type"), // "image" or "video"
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterMessageSchema = createInsertSchema(theaterMessages).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterMessage = z.infer<typeof insertTheaterMessageSchema>;
export type TheaterMessage = typeof theaterMessages.$inferSelect;

export const theaterRoomsRelations = relations(theaterRooms, ({ many }) => ({
  messages: many(theaterMessages),
}));

export const theaterMessagesRelations = relations(theaterMessages, ({ one }) => ({
  room: one(theaterRooms, {
    fields: [theaterMessages.roomId],
    references: [theaterRooms.id],
  }),
  sender: one(users, {
    fields: [theaterMessages.senderId],
    references: [users.id],
  }),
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

export const gameScoresRelations = relations(gameScores, ({ one }) => ({
  user: one(users, {
    fields: [gameScores.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));

export const inviteCodesRelations = relations(inviteCodes, ({ one }) => ({
  creator: one(users, {
    fields: [inviteCodes.createdById],
    references: [users.id],
    relationName: "inviteCreator",
  }),
  usedBy: one(users, {
    fields: [inviteCodes.usedById],
    references: [users.id],
    relationName: "inviteUser",
  }),
}));

export const verificationProofsRelations = relations(verificationProofs, ({ one }) => ({
  user: one(users, {
    fields: [verificationProofs.userId],
    references: [users.id],
  }),
}));

export const peerAttestationsRelations = relations(peerAttestations, ({ one }) => ({
  attester: one(users, {
    fields: [peerAttestations.attesterId],
    references: [users.id],
    relationName: "attester",
  }),
  target: one(users, {
    fields: [peerAttestations.targetId],
    references: [users.id],
    relationName: "attestationTarget",
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
    relationName: "reporter",
  }),
  target: one(users, {
    fields: [reports.targetId],
    references: [users.id],
    relationName: "reportTarget",
  }),
}));

export const blocksRelations = relations(blocks, ({ one }) => ({
  blocker: one(users, {
    fields: [blocks.blockerId],
    references: [users.id],
    relationName: "blocker",
  }),
  blocked: one(users, {
    fields: [blocks.blockedId],
    references: [users.id],
    relationName: "blocked",
  }),
}));

export const eliteApplicationsRelations = relations(eliteApplications, ({ one }) => ({
  user: one(users, {
    fields: [eliteApplications.userId],
    references: [users.id],
  }),
  reviewer: one(users, {
    fields: [eliteApplications.reviewedBy],
    references: [users.id],
    relationName: "applicationReviewer",
  }),
}));

export const poolPartyNominationsRelations = relations(poolPartyNominations, ({ one, many }) => ({
  user: one(users, {
    fields: [poolPartyNominations.userId],
    references: [users.id],
  }),
  votes: many(poolPartyVotes),
}));

export const poolPartyVotesRelations = relations(poolPartyVotes, ({ one }) => ({
  nomination: one(poolPartyNominations, {
    fields: [poolPartyVotes.nominationId],
    references: [poolPartyNominations.id],
  }),
  voter: one(users, {
    fields: [poolPartyVotes.voterId],
    references: [users.id],
  }),
}));

// Profile photos table (for multiple photos per user)
export const profilePhotos = pgTable("profile_photos", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
  isMain: boolean("is_main").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProfilePhotoSchema = createInsertSchema(profilePhotos).omit({
  id: true,
  createdAt: true,
});
export type InsertProfilePhoto = z.infer<typeof insertProfilePhotoSchema>;
export type ProfilePhoto = typeof profilePhotos.$inferSelect;

export const profilePhotosRelations = relations(profilePhotos, ({ one }) => ({
  user: one(users, {
    fields: [profilePhotos.userId],
    references: [users.id],
  }),
}));

// Theater rooms table
export const theaterRooms = pgTable("theater_rooms", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name").notNull(),
  description: text("description"),
  icon: varchar("icon").default("users"),
  isPrivate: boolean("is_private").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterRoomSchema = createInsertSchema(theaterRooms).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterRoom = z.infer<typeof insertTheaterRoomSchema>;
export type TheaterRoom = typeof theaterRooms.$inferSelect;

// Theater messages table
export const theaterMessages = pgTable("theater_messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  roomId: integer("room_id").notNull().references(() => theaterRooms.id, { onDelete: "cascade" }),
  senderId: varchar("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  mediaUrl: varchar("media_url"),
  mediaType: varchar("media_type"), // "image" or "video"
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTheaterMessageSchema = createInsertSchema(theaterMessages).omit({
  id: true,
  createdAt: true,
});
export type InsertTheaterMessage = z.infer<typeof insertTheaterMessageSchema>;
export type TheaterMessage = typeof theaterMessages.$inferSelect;

export const theaterRoomsRelations = relations(theaterRooms, ({ many }) => ({
  messages: many(theaterMessages),
}));

export const theaterMessagesRelations = relations(theaterMessages, ({ one }) => ({
  room: one(theaterRooms, {
    fields: [theaterMessages.roomId],
    references: [theaterRooms.id],
  }),
  sender: one(users, {
    fields: [theaterMessages.senderId],
    references: [users.id],
  }),
}));
