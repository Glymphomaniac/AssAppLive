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
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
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
      .where(eq(users.id, inviteData.createdById));
    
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
    const attester = await this.getUser(attestationData.attesterId);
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
      .where(eq(users.id, attestationData.targetId));
    
    // Recalculate target's trust score
    await this.updateUserTrustScore(attestationData.targetId);
    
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
      .where(eq(users.id, reportData.targetId));
    
    // Recalculate target's trust score
    await this.updateUserTrustScore(reportData.targetId);
    
    // Update inviter's trust score if applicable
    const target = await this.getUser(reportData.targetId);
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
      .where(eq(users.id, blockData.blockedId));
    
    // Recalculate target's trust score
    await this.updateUserTrustScore(blockData.blockedId);
    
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
}

export const storage = new DatabaseStorage();
