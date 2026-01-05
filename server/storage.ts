import {
  users,
  matches,
  messages,
  votes,
  inviteCodes,
  verificationProofs,
  peerAttestations,
  reports,
  blocks,
  eliteApplications,
  poolPartyNominations,
  poolPartyVotes,
  gameScores,
  achievements,
  profilePhotos,
  theaterRooms,
  theaterMessages,
  type User,
  type UpsertUser,
  type Match,
  type InsertMatch,
  type Message,
  type InsertMessage,
  type Vote,
  type InsertVote,
  type InviteCode,
  type InsertInviteCode,
  type VerificationProof,
  type InsertVerificationProof,
  type PeerAttestation,
  type InsertPeerAttestation,
  type Report,
  type InsertReport,
  type Block,
  type InsertBlock,
  type EliteApplication,
  type InsertEliteApplication,
  type PoolPartyNomination,
  type InsertPoolPartyNomination,
  type PoolPartyVote,
  type InsertPoolPartyVote,
  type GameScore,
  type InsertGameScore,
  type Achievement,
  type InsertAchievement,
  type ProfilePhoto,
  type InsertProfilePhoto,
  type TheaterRoom,
  type InsertTheaterRoom,
  type TheaterMessage,
  type InsertTheaterMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, sql, desc, isNull, gt, lt } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User profile operations
  updateUserProfile(id: string, updates: Partial<User>): Promise<User | undefined>;
  getNearbyUsers(latitude: number, longitude: number, radiusMiles: number, excludeUserId: string): Promise<User[]>;
  
  // Match operations
  createMatch(match: InsertMatch): Promise<Match>;
  getMatch(id: number): Promise<Match | undefined>;
  getUserMatches(userId: string): Promise<Match[]>;
  updateMatchStatus(id: number, status: string): Promise<Match | undefined>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMatchMessages(matchId: number): Promise<Message[]>;
  
  // Vote operations
  createVote(vote: InsertVote): Promise<Vote>;
  getUserVoteScore(userId: string): Promise<number>;
  getTopVotedUsers(limit: number): Promise<Array<User & { score: number }>>;

  // Invite code operations
  createInviteCode(inviteCode: InsertInviteCode): Promise<InviteCode>;
  getInviteCode(code: string): Promise<InviteCode | undefined>;
  getUserInviteCodes(userId: string): Promise<InviteCode[]>;
  redeemInviteCode(code: string, userId: string): Promise<InviteCode | undefined>;
  resetUserInvites(userId: string): Promise<User | undefined>;
  
  // Verification operations
  createVerificationProof(proof: InsertVerificationProof): Promise<VerificationProof>;
  getUserVerificationProofs(userId: string): Promise<VerificationProof[]>;
  updateVerificationProof(id: number, updates: Partial<VerificationProof>): Promise<VerificationProof | undefined>;
  
  // Peer attestation operations
  createPeerAttestation(attestation: InsertPeerAttestation): Promise<PeerAttestation>;
  getUserAttestations(userId: string): Promise<PeerAttestation[]>;
  
  // Trust score operations
  calculateTrustScore(userId: string): Promise<number>;
  updateUserTrustScore(userId: string): Promise<User | undefined>;
  
  // Block/Report operations
  createReport(report: InsertReport): Promise<Report>;
  createBlock(block: InsertBlock): Promise<Block>;
  removeBlock(blockerId: string, blockedId: string): Promise<void>;
  getUserBlocks(userId: string): Promise<Block[]>;
  isBlocked(blockerId: string, blockedId: string): Promise<boolean>;

  // Elite tier (Just the Tip) application operations
  createEliteApplication(application: InsertEliteApplication): Promise<EliteApplication>;
  getEliteApplication(userId: string): Promise<EliteApplication | undefined>;
  getLatestEliteApplication(userId: string): Promise<EliteApplication | undefined>;
  getPendingEliteApplications(): Promise<EliteApplication[]>;
  reviewEliteApplication(id: number, reviewerId: string, status: "approved" | "rejected", notes?: string): Promise<EliteApplication | undefined>;
  updateEliteApplicationScan(id: number, scanScore: number): Promise<EliteApplication | undefined>;
  completeEliteApplicationScan(id: number, scanScore: number, status: "approved" | "rejected", userId: string): Promise<EliteApplication | undefined>;
  canApplyForElite(userId: string): Promise<{ canApply: boolean; reason?: string; canReapplyAt?: Date }>;

  // Pool party nomination/voting operations
  createPoolPartyNomination(nomination: InsertPoolPartyNomination): Promise<PoolPartyNomination>;
  getPoolPartyNomination(userId: string): Promise<PoolPartyNomination | undefined>;
  getActivePoolPartyNominations(): Promise<PoolPartyNomination[]>;
  castPoolPartyVote(vote: InsertPoolPartyVote): Promise<PoolPartyVote>;
  hasVotedOnNomination(nominationId: number, voterId: string): Promise<boolean>;
  tallyPoolPartyVotes(nominationId: number): Promise<PoolPartyNomination | undefined>;

  // Game score operations
  saveGameScore(userId: string, gameType: string, score: number): Promise<GameScore>;
  getUserGameScores(userId: string): Promise<GameScore[]>;
  getLeaderboard(gameType: string, limit: number): Promise<Array<{ user: User; score: GameScore }>>;
  getTotalUserPoints(userId: string): Promise<number>;

  // Achievement operations
  unlockAchievement(userId: string, achievementType: string): Promise<Achievement | null>;
  getUserAchievements(userId: string): Promise<Achievement[]>;

  // Profile photo operations
  addProfilePhoto(photo: InsertProfilePhoto): Promise<ProfilePhoto>;
  getUserPhotos(userId: string): Promise<ProfilePhoto[]>;
  deleteProfilePhoto(id: number, userId: string): Promise<void>;
  setMainPhoto(id: number, userId: string): Promise<void>;

  // Theater operations
  getTheaterRooms(): Promise<TheaterRoom[]>;
  getTheaterRoom(id: number): Promise<TheaterRoom | undefined>;
  createTheaterRoom(room: InsertTheaterRoom): Promise<TheaterRoom>;
  getTheaterMessages(roomId: number, limit?: number): Promise<Array<TheaterMessage & { sender: User }>>;
  createTheaterMessage(message: InsertTheaterMessage): Promise<TheaterMessage>;

  // Get users for voting (random users excluding self and already voted)
  getUsersForVoting(userId: string, limit: number): Promise<User[]>;
  
  // Get all users for browsing
  getAllUsers(excludeUserId: string): Promise<User[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData as any)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        } as any,
      })
      .returning();
    return user;
  }

  async updateUserProfile(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getNearbyUsers(
    latitude: number,
    longitude: number,
    radiusMiles: number,
    excludeUserId: string
  ): Promise<User[]> {
    // Haversine formula for distance calculation in PostgreSQL
    // 3959 is Earth's radius in miles
    const nearbyUsers = await db
      .select()
      .from(users)
      .where(
        and(
          sql`${users.id} != ${excludeUserId}`,
          sql`${users.latitude} IS NOT NULL`,
          sql`${users.longitude} IS NOT NULL`,
          sql`(
            3959 * acos(
              cos(radians(${latitude})) *
              cos(radians(${users.latitude})) *
              cos(radians(${users.longitude}) - radians(${longitude})) +
              sin(radians(${latitude})) *
              sin(radians(${users.latitude}))
            )
          ) <= ${radiusMiles}`
        )
      );
    
    return nearbyUsers;
  }

  // Match operations
  async createMatch(matchData: InsertMatch): Promise<Match> {
    const [match] = await db.insert(matches).values(matchData as any).returning();
    return match;
  }

  async getMatch(id: number): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }

  async getUserMatches(userId: string): Promise<Match[]> {
    return await db
      .select()
      .from(matches)
      .where(
        and(
          or(eq(matches.userId1, userId), eq(matches.userId2, userId)),
          eq(matches.status, "accepted")
        )
      )
      .orderBy(desc(matches.createdAt));
  }

  async updateMatchStatus(id: number, status: string): Promise<Match | undefined> {
    const [match] = await db
      .update(matches)
      .set({ status })
      .where(eq(matches.id, id))
      .returning();
    return match;
  }

  // Message operations
  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(messageData as any).returning();
    return message;
  }

  async getMatchMessages(matchId: number): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.matchId, matchId))
      .orderBy(messages.createdAt);
  }

  // Vote operations
  async createVote(voteData: InsertVote): Promise<Vote> {
    const [vote] = await db
      .insert(votes)
      .values(voteData as any)
      .onConflictDoUpdate({
        target: [votes.voterId, votes.targetId],
        set: { voteType: (voteData as any).voteType, createdAt: new Date() },
      })
      .returning();
    return vote;
  }

  async getUserVoteScore(userId: string): Promise<number> {
    const result = await db
      .select({
        fireCount: sql<number>`COUNT(CASE WHEN ${votes.voteType} = 'fire' THEN 1 END)`,
        iceCount: sql<number>`COUNT(CASE WHEN ${votes.voteType} = 'ice' THEN 1 END)`,
      })
      .from(votes)
      .where(eq(votes.targetId, userId));

    const fireCount = Number(result[0]?.fireCount || 0);
    const iceCount = Number(result[0]?.iceCount || 0);
    const totalVotes = fireCount + iceCount;
    
    if (totalVotes === 0) return 0;
    
    // Score out of 10 based on fire percentage
    return (fireCount / totalVotes) * 10;
  }

  async getTopVotedUsers(limit: number): Promise<Array<User & { score: number }>>  {
    const topUsers = await db
      .select({
        user: users,
        fireCount: sql<number>`COUNT(CASE WHEN ${votes.voteType} = 'fire' THEN 1 END)`,
        totalCount: sql<number>`COUNT(*)`,
      })
      .from(users)
      .leftJoin(votes, eq(votes.targetId, users.id))
      .groupBy(users.id)
      .having(sql`COUNT(*) > 0`)
      .orderBy(sql`COUNT(CASE WHEN ${votes.voteType} = 'fire' THEN 1 END) DESC`)
      .limit(limit);

    return topUsers.map((row) => {
      const fireCount = Number(row.fireCount || 0);
      const totalCount = Number(row.totalCount || 0);
      const score = totalCount > 0 ? (fireCount / totalCount) * 10 : 0;
      return {
        ...row.user,
        score: Number(score.toFixed(1)),
      };
    });
  }

  // Invite code operations
  private generateInviteCode(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  async createInviteCode(inviteData: InsertInviteCode): Promise<InviteCode> {
    const code = this.generateInviteCode();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // 30 day expiry
    
    const [inviteCode] = await db
      .insert(inviteCodes)
      .values({ ...inviteData, code, expiresAt } as any)
      .returning();
    
    // Decrement user's remaining invites
    await db
      .update(users)
      .set({ invitesRemaining: sql`${users.invitesRemaining} - 1` })
      .where(eq(users.id, inviteData.createdById as string));
    
    return inviteCode;
  }

  async getInviteCode(code: string): Promise<InviteCode | undefined> {
    const [inviteCode] = await db
      .select()
      .from(inviteCodes)
      .where(eq(inviteCodes.code, code));
    return inviteCode;
  }

  async getUserInviteCodes(userId: string): Promise<InviteCode[]> {
    return await db
      .select()
      .from(inviteCodes)
      .where(eq(inviteCodes.createdById, userId))
      .orderBy(desc(inviteCodes.createdAt));
  }

  async redeemInviteCode(code: string, userId: string): Promise<InviteCode | undefined> {
    const [inviteCode] = await db
      .update(inviteCodes)
      .set({ usedById: userId, usedAt: new Date() })
      .where(
        and(
          eq(inviteCodes.code, code),
          isNull(inviteCodes.usedById),
          gt(inviteCodes.expiresAt, new Date())
        )
      )
      .returning();
    
    if (inviteCode) {
      // Update the new user's invitedById
      await db
        .update(users)
        .set({ invitedById: inviteCode.createdById })
        .where(eq(users.id, userId));
    }
    
    return inviteCode;
  }

  async resetUserInvites(userId: string): Promise<User | undefined> {
    const now = new Date();
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (!user) return undefined;
    
    // Check if reset is due (monthly reset)
    const resetDue = !user.invitesResetAt || 
      (now.getTime() - new Date(user.invitesResetAt).getTime()) > 30 * 24 * 60 * 60 * 1000;
    
    if (resetDue) {
      const [updated] = await db
        .update(users)
        .set({ invitesRemaining: 3, invitesResetAt: now })
        .where(eq(users.id, userId))
        .returning();
      return updated;
    }
    
    return user;
  }

  // Verification operations
  async createVerificationProof(proofData: InsertVerificationProof): Promise<VerificationProof> {
    const [proof] = await db
      .insert(verificationProofs)
      .values(proofData as any)
      .returning();
    return proof;
  }

  async getUserVerificationProofs(userId: string): Promise<VerificationProof[]> {
    return await db
      .select()
      .from(verificationProofs)
      .where(eq(verificationProofs.userId, userId))
      .orderBy(desc(verificationProofs.createdAt));
  }

  async updateVerificationProof(id: number, updates: Partial<VerificationProof>): Promise<VerificationProof | undefined> {
    const [proof] = await db
      .update(verificationProofs)
      .set(updates)
      .where(eq(verificationProofs.id, id))
      .returning();
    return proof;
  }

  // Peer attestation operations
  async createPeerAttestation(attestationData: InsertPeerAttestation): Promise<PeerAttestation> {
    // Get attester's trust score to weight the attestation
    const attester = await this.getUser(attestationData.attesterId as string);
    const weight = attester ? (attester.trustScore / 100) : 0.5;
    
    const [attestation] = await db
      .insert(peerAttestations)
      .values({ ...attestationData, weight } as any)
      .onConflictDoNothing()
      .returning();
    
    // Increment target's peer attestation count
    await db
      .update(users)
      .set({ peerAttestations: sql`${users.peerAttestations} + 1` })
      .where(eq(users.id, attestationData.targetId as string));
    
    // Recalculate target's trust score
    await this.updateUserTrustScore(attestationData.targetId as string);
    
    return attestation;
  }

  async getUserAttestations(userId: string): Promise<PeerAttestation[]> {
    return await db
      .select()
      .from(peerAttestations)
      .where(eq(peerAttestations.targetId, userId));
  }

  // Trust score calculation
  async calculateTrustScore(userId: string): Promise<number> {
    const user = await this.getUser(userId);
    if (!user) return 0;

    let score = 0;
    
    // Base points (max 20)
    score += 10; // Account exists
    if (user.createdAt) {
      const accountAgeDays = (Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      score += Math.min(10, accountAgeDays / 3); // Up to 10 points for 30+ days
    }
    
    // Verification proofs (max 40)
    if (user.photoVerified) score += 15;
    if (user.ageVerified) score += 10;
    if (user.workEmailVerified) score += 10;
    if (user.eventVerified) score += 5;
    
    // Peer attestations (max 15)
    score += Math.min(15, user.peerAttestations * 5);
    
    // Invite lineage (max 10)
    if (user.invitedById) {
      const inviter = await this.getUser(user.invitedById);
      if (inviter) {
        score += Math.min(10, inviter.inviteTrustScore / 10);
      }
    }
    
    // Behavior penalties (negative)
    score -= Math.min(15, user.reportCount * 5);
    score -= Math.min(10, user.blockCount * 2);
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  async updateUserTrustScore(userId: string): Promise<User | undefined> {
    const trustScore = await this.calculateTrustScore(userId);
    
    // Determine trust tier
    let trustTier = "basic";
    if (trustScore >= 70) trustTier = "gold";
    else if (trustScore >= 40) trustTier = "verified";
    
    const [user] = await db
      .update(users)
      .set({ trustScore, trustTier, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }

  // Block/Report operations
  async createReport(reportData: InsertReport): Promise<Report> {
    const [report] = await db
      .insert(reports)
      .values(reportData as any)
      .returning();
    
    // Increment target's report count
    await db
      .update(users)
      .set({ reportCount: sql`${users.reportCount} + 1` })
      .where(eq(users.id, reportData.targetId as string));
    
    // Recalculate target's trust score
    await this.updateUserTrustScore(reportData.targetId as string);
    
    // Update inviter's trust score if applicable
    const target = await this.getUser(reportData.targetId as string);
    if (target?.invitedById) {
      await db
        .update(users)
        .set({ inviteTrustScore: sql`GREATEST(0, ${users.inviteTrustScore} - 5)` })
        .where(eq(users.id, target.invitedById));
    }
    
    return report;
  }

  async createBlock(blockData: InsertBlock): Promise<Block> {
    const [block] = await db
      .insert(blocks)
      .values(blockData as any)
      .onConflictDoNothing()
      .returning();
    
    // Increment target's block count
    await db
      .update(users)
      .set({ blockCount: sql`${users.blockCount} + 1` })
      .where(eq(users.id, blockData.blockedId as string));
    
    // Recalculate target's trust score
    await this.updateUserTrustScore(blockData.blockedId as string);
    
    return block;
  }

  async removeBlock(blockerId: string, blockedId: string): Promise<void> {
    await db
      .delete(blocks)
      .where(
        and(
          eq(blocks.blockerId, blockerId),
          eq(blocks.blockedId, blockedId)
        )
      );
  }

  async getUserBlocks(userId: string): Promise<Block[]> {
    return await db
      .select()
      .from(blocks)
      .where(eq(blocks.blockerId, userId));
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    const [block] = await db
      .select()
      .from(blocks)
      .where(
        and(
          eq(blocks.blockerId, blockerId),
          eq(blocks.blockedId, blockedId)
        )
      );
    return !!block;
  }

  // Elite tier (Just the Tip) application operations
  async createEliteApplication(applicationData: InsertEliteApplication): Promise<EliteApplication> {
    const [application] = await db
      .insert(eliteApplications)
      .values(applicationData as any)
      .returning();
    return application;
  }

  async getEliteApplication(userId: string): Promise<EliteApplication | undefined> {
    const [application] = await db
      .select()
      .from(eliteApplications)
      .where(
        and(
          eq(eliteApplications.userId, userId),
          eq(eliteApplications.status, "approved")
        )
      );
    return application;
  }

  async getLatestEliteApplication(userId: string): Promise<EliteApplication | undefined> {
    const [application] = await db
      .select()
      .from(eliteApplications)
      .where(eq(eliteApplications.userId, userId))
      .orderBy(desc(eliteApplications.createdAt))
      .limit(1);
    return application;
  }

  async getPendingEliteApplications(): Promise<EliteApplication[]> {
    return await db
      .select()
      .from(eliteApplications)
      .where(eq(eliteApplications.status, "pending"))
      .orderBy(eliteApplications.createdAt);
  }

  async reviewEliteApplication(
    id: number,
    reviewerId: string,
    status: "approved" | "rejected",
    notes?: string
  ): Promise<EliteApplication | undefined> {
    const now = new Date();
    const canReapplyAt = status === "rejected" 
      ? new Date(now.getTime() + 72 * 60 * 60 * 1000) // 72 hours from now
      : null;

    const [application] = await db
      .update(eliteApplications)
      .set({
        status,
        reviewedAt: now,
        reviewedBy: reviewerId,
        reviewNotes: notes,
        canReapplyAt,
      })
      .where(eq(eliteApplications.id, id))
      .returning();

    // If approved, update user's tier to premium elite (tier 5)
    if (application && status === "approved") {
      await db
        .update(users)
        .set({ tier: 5, updatedAt: now })
        .where(eq(users.id, application.userId));
    }

    return application;
  }

  async updateEliteApplicationScan(id: number, scanScore: number): Promise<EliteApplication | undefined> {
    const [application] = await db
      .update(eliteApplications)
      .set({
        scanScore,
        status: "pending",
      })
      .where(eq(eliteApplications.id, id))
      .returning();
    return application;
  }

  async completeEliteApplicationScan(id: number, scanScore: number, status: "approved" | "rejected", userId: string): Promise<EliteApplication | undefined> {
    const now = new Date();
    const updateData: any = {
      scanScore,
      status,
      reviewedAt: now,
    };

    // If rejected, set 72-hour cooldown before reapplying
    if (status === "rejected") {
      updateData.canReapplyAt = new Date(now.getTime() + 72 * 60 * 60 * 1000);
    }

    const [application] = await db
      .update(eliteApplications)
      .set(updateData)
      .where(eq(eliteApplications.id, id))
      .returning();

    // If approved, upgrade user to tier 5
    if (status === "approved" && application) {
      await db
        .update(users)
        .set({ tier: 5, updatedAt: now })
        .where(eq(users.id, userId));
    }

    return application;
  }

  async canApplyForElite(userId: string): Promise<{ canApply: boolean; reason?: string; canReapplyAt?: Date }> {
    // Check if already approved
    const approvedApplication = await this.getEliteApplication(userId);
    if (approvedApplication) {
      return { canApply: false, reason: "Already an elite member" };
    }

    // Check if has pending application
    const latestApplication = await this.getLatestEliteApplication(userId);
    if (latestApplication) {
      if (latestApplication.status === "pending") {
        return { canApply: false, reason: "Application pending review" };
      }
      
      if (latestApplication.status === "rejected" && latestApplication.canReapplyAt) {
        const canReapplyAt = new Date(latestApplication.canReapplyAt);
        if (new Date() < canReapplyAt) {
          return { 
            canApply: false, 
            reason: "Must wait before reapplying", 
            canReapplyAt 
          };
        }
      }
    }

    return { canApply: true };
  }

  // Pool party nomination/voting operations
  async createPoolPartyNomination(nominationData: InsertPoolPartyNomination): Promise<PoolPartyNomination> {
    const [nomination] = await db
      .insert(poolPartyNominations)
      .values(nominationData as any)
      .returning();
    return nomination;
  }

  async getPoolPartyNomination(userId: string): Promise<PoolPartyNomination | undefined> {
    const [nomination] = await db
      .select()
      .from(poolPartyNominations)
      .where(eq(poolPartyNominations.userId, userId));
    return nomination;
  }

  async getActivePoolPartyNominations(): Promise<PoolPartyNomination[]> {
    return await db
      .select()
      .from(poolPartyNominations)
      .where(
        and(
          eq(poolPartyNominations.status, "voting"),
          gt(poolPartyNominations.votingEndsAt, new Date())
        )
      )
      .orderBy(poolPartyNominations.nominatedAt);
  }

  async castPoolPartyVote(voteData: InsertPoolPartyVote): Promise<PoolPartyVote> {
    const [vote] = await db
      .insert(poolPartyVotes)
      .values({
        nominationId: voteData.nominationId as number,
        voterId: voteData.voterId as string,
        voteType: voteData.voteType as string,
      } as any)
      .onConflictDoNothing()
      .returning();

    // Update vote counts on nomination
    if (vote) {
      const updateField = vote.voteType === "yes" 
        ? { voteCountYes: sql`${poolPartyNominations.voteCountYes} + 1` }
        : { voteCountNo: sql`${poolPartyNominations.voteCountNo} + 1` };
      
      await db
        .update(poolPartyNominations)
        .set(updateField)
        .where(eq(poolPartyNominations.id, vote.nominationId));
    }

    return vote;
  }

  async hasVotedOnNomination(nominationId: number, voterId: string): Promise<boolean> {
    const [vote] = await db
      .select()
      .from(poolPartyVotes)
      .where(
        and(
          eq(poolPartyVotes.nominationId, nominationId),
          eq(poolPartyVotes.voterId, voterId)
        )
      );
    return !!vote;
  }

  async tallyPoolPartyVotes(nominationId: number): Promise<PoolPartyNomination | undefined> {
    const [nomination] = await db
      .select()
      .from(poolPartyNominations)
      .where(eq(poolPartyNominations.id, nominationId));

    if (!nomination) return undefined;

    // Determine result based on votes (>50% yes votes to approve)
    const totalVotes = nomination.voteCountYes + nomination.voteCountNo;
    const status = totalVotes > 0 && nomination.voteCountYes > nomination.voteCountNo 
      ? "approved" 
      : "rejected";

    const [updated] = await db
      .update(poolPartyNominations)
      .set({ status, resultAt: new Date() })
      .where(eq(poolPartyNominations.id, nominationId))
      .returning();

    return updated;
  }

  // Game score operations
  async saveGameScore(userId: string, gameType: string, score: number): Promise<GameScore> {
    const existing = await db
      .select()
      .from(gameScores)
      .where(and(eq(gameScores.userId, userId), eq(gameScores.gameType, gameType)));

    if (existing.length > 0) {
      const current = existing[0];
      const newHighScore = Math.max(current.highScore, score);
      const [updated] = await db
        .update(gameScores)
        .set({
          score,
          highScore: newHighScore,
          gamesPlayed: sql`${gameScores.gamesPlayed} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(gameScores.id, current.id))
        .returning();
      return updated;
    }

    const [newScore] = await db
      .insert(gameScores)
      .values({ userId, gameType, score, highScore: score, gamesPlayed: 1 })
      .returning();
    return newScore;
  }

  async getUserGameScores(userId: string): Promise<GameScore[]> {
    return await db
      .select()
      .from(gameScores)
      .where(eq(gameScores.userId, userId));
  }

  async getLeaderboard(gameType: string, limit: number): Promise<Array<{ user: User; score: GameScore }>> {
    const results = await db
      .select()
      .from(gameScores)
      .innerJoin(users, eq(gameScores.userId, users.id))
      .where(eq(gameScores.gameType, gameType))
      .orderBy(desc(gameScores.highScore))
      .limit(limit);

    return results.map((r) => ({
      user: r.users,
      score: r.game_scores,
    }));
  }

  async getTotalUserPoints(userId: string): Promise<number> {
    const scores = await this.getUserGameScores(userId);
    return scores.reduce((sum, s) => sum + s.highScore, 0);
  }

  // Achievement operations
  async unlockAchievement(userId: string, achievementType: string): Promise<Achievement | null> {
    try {
      const [achievement] = await db
        .insert(achievements)
        .values({ userId, achievementType })
        .onConflictDoNothing()
        .returning();
      return achievement || null;
    } catch {
      return null;
    }
  }

  async getUserAchievements(userId: string): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.userId, userId));
  }

  // Profile photo operations
  async addProfilePhoto(photoData: InsertProfilePhoto): Promise<ProfilePhoto> {
    const [photo] = await db
      .insert(profilePhotos)
      .values(photoData as any)
      .returning();
    return photo;
  }

  async getUserPhotos(userId: string): Promise<ProfilePhoto[]> {
    return await db
      .select()
      .from(profilePhotos)
      .where(eq(profilePhotos.userId, userId))
      .orderBy(profilePhotos.sortOrder);
  }

  async deleteProfilePhoto(id: number, userId: string): Promise<void> {
    await db
      .delete(profilePhotos)
      .where(and(eq(profilePhotos.id, id), eq(profilePhotos.userId, userId)));
  }

  async setMainPhoto(id: number, userId: string): Promise<void> {
    // First, unset all main photos for user
    await db
      .update(profilePhotos)
      .set({ isMain: false })
      .where(eq(profilePhotos.userId, userId));
    
    // Then set the selected photo as main
    await db
      .update(profilePhotos)
      .set({ isMain: true })
      .where(and(eq(profilePhotos.id, id), eq(profilePhotos.userId, userId)));
  }

  // Theater operations
  async getTheaterRooms(): Promise<TheaterRoom[]> {
    return await db.select().from(theaterRooms).orderBy(theaterRooms.id);
  }

  async getTheaterRoom(id: number): Promise<TheaterRoom | undefined> {
    const [room] = await db.select().from(theaterRooms).where(eq(theaterRooms.id, id));
    return room;
  }

  async createTheaterRoom(roomData: InsertTheaterRoom): Promise<TheaterRoom> {
    const [room] = await db.insert(theaterRooms).values(roomData as any).returning();
    return room;
  }

  async getTheaterMessages(roomId: number, limit: number = 50): Promise<Array<TheaterMessage & { sender: User }>> {
    const results = await db
      .select()
      .from(theaterMessages)
      .innerJoin(users, eq(theaterMessages.senderId, users.id))
      .where(eq(theaterMessages.roomId, roomId))
      .orderBy(desc(theaterMessages.createdAt))
      .limit(limit);
    
    return results.map(r => ({
      ...r.theater_messages,
      sender: r.users
    })).reverse();
  }

  async createTheaterMessage(messageData: InsertTheaterMessage): Promise<TheaterMessage> {
    const [message] = await db
      .insert(theaterMessages)
      .values(messageData as any)
      .returning();
    return message;
  }

  // Get users for voting (excluding self and already voted on)
  async getUsersForVoting(userId: string, limit: number): Promise<User[]> {
    const votedUserIds = db
      .select({ targetId: votes.targetId })
      .from(votes)
      .where(eq(votes.voterId, userId));

    return await db
      .select()
      .from(users)
      .where(
        and(
          sql`${users.id} != ${userId}`,
          sql`${users.id} NOT IN (${votedUserIds})`,
          sql`${users.age} IS NOT NULL`
        )
      )
      .limit(limit);
  }

  // Get all users for browsing
  async getAllUsers(excludeUserId: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        and(
          sql`${users.id} != ${excludeUserId}`,
          sql`${users.age} IS NOT NULL`
        )
      )
      .orderBy(desc(users.lastActive));
  }
}

export const storage = new DatabaseStorage();
