import {
  users,
  matches,
  messages,
  votes,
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
  type TheaterRoom,
  type InsertTheaterRoom,
  type TheaterMessage,
  type InsertTheaterMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, sql, desc } from "drizzle-orm";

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

  // Theater room operations
  createTheaterRoom(room: InsertTheaterRoom): Promise<TheaterRoom>;
  getTheaterRoom(id: number): Promise<TheaterRoom | undefined>;
  getAllTheaterRooms(): Promise<TheaterRoom[]>;
  updateTheaterRoom(id: number, updates: Partial<InsertTheaterRoom>): Promise<TheaterRoom | undefined>;
  deleteTheaterRoom(id: number): Promise<boolean>;

  // Theater message operations
  createTheaterMessage(message: InsertTheaterMessage): Promise<TheaterMessage>;
  getTheaterRoomMessages(roomId: number, limit?: number): Promise<TheaterMessage[]>;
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

  // Theater room operations
  async createTheaterRoom(roomData: InsertTheaterRoom): Promise<TheaterRoom> {
    const [room] = await db.insert(theaterRooms).values(roomData as any).returning();
    return room;
  }

  async getTheaterRoom(id: number): Promise<TheaterRoom | undefined> {
    const [room] = await db.select().from(theaterRooms).where(eq(theaterRooms.id, id));
    return room;
  }

  async getAllTheaterRooms(): Promise<TheaterRoom[]> {
    return await db
      .select()
      .from(theaterRooms)
      .orderBy(desc(theaterRooms.createdAt));
  }

  async updateTheaterRoom(id: number, updates: Partial<InsertTheaterRoom>): Promise<TheaterRoom | undefined> {
    const [room] = await db
      .update(theaterRooms)
      .set(updates)
      .where(eq(theaterRooms.id, id))
      .returning();
    return room;
  }

  async deleteTheaterRoom(id: number): Promise<boolean> {
    const result = await db.delete(theaterRooms).where(eq(theaterRooms.id, id));
    return true;
  }

  // Theater message operations
  async createTheaterMessage(messageData: InsertTheaterMessage): Promise<TheaterMessage> {
    const [message] = await db.insert(theaterMessages).values(messageData as any).returning();
    return message;
  }

  async getTheaterRoomMessages(roomId: number, limit: number = 100): Promise<TheaterMessage[]> {
    return await db
      .select()
      .from(theaterMessages)
      .where(eq(theaterMessages.roomId, roomId))
      .orderBy(desc(theaterMessages.createdAt))
      .limit(limit);
  }

  // Stripe operations - query from stripe schema (managed by stripe-replit-sync)
  async getProduct(productId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE id = ${productId}`
    );
    return result.rows[0] || null;
  }

  async listProducts(active = true, limit = 20, offset = 0) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.products WHERE active = ${active} LIMIT ${limit} OFFSET ${offset}`
    );
    return result.rows;
  }

  async listProductsWithPrices(active = true, limit = 20, offset = 0) {
    const result = await db.execute(
      sql`
        WITH paginated_products AS (
          SELECT id, name, description, metadata, active
          FROM stripe.products
          WHERE active = ${active}
          ORDER BY id
          LIMIT ${limit} OFFSET ${offset}
        )
        SELECT 
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.active as product_active,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring,
          pr.active as price_active,
          pr.metadata as price_metadata
        FROM paginated_products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        ORDER BY p.id, pr.unit_amount
      `
    );
    return result.rows;
  }

  async getPrice(priceId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.prices WHERE id = ${priceId}`
    );
    return result.rows[0] || null;
  }

  async listPrices(active = true, limit = 20, offset = 0) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.prices WHERE active = ${active} LIMIT ${limit} OFFSET ${offset}`
    );
    return result.rows;
  }

  async getPricesForProduct(productId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.prices WHERE product = ${productId} AND active = true`
    );
    return result.rows;
  }

  async getSubscription(subscriptionId: string) {
    const result = await db.execute(
      sql`SELECT * FROM stripe.subscriptions WHERE id = ${subscriptionId}`
    );
    return result.rows[0] || null;
  }

  async updateUserStripeInfo(userId: string, stripeInfo: {
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    idVerificationStatus?: string;
  }) {
    const [user] = await db
      .update(users)
      .set({ ...stripeInfo, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }
}

export const storage = new DatabaseStorage();
