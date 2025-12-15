import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { stripeService } from "./stripeService";
import { getStripePublishableKey } from "./stripeClient";
import { 
  insertMatchSchema, 
  insertMessageSchema, 
  insertVoteSchema, 
  insertTheaterRoomSchema, 
  insertTheaterMessageSchema,
  insertPoolPartyVoteSchema,
  insertPoolPartySuggestionSchema,
  insertVerificationRequestSchema,
} from "@shared/schema";

const MAX_MESSAGE_LENGTH = 2000;

function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';
  
  return input
    .trim()
    .slice(0, MAX_MESSAGE_LENGTH)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

interface TheaterClient {
  ws: WebSocket;
  roomId: number;
  userId?: string;
  userName?: string;
}

const theaterClients: Map<WebSocket, TheaterClient> = new Map();

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let user = await storage.getUser(userId);
      
      if (user?.stripeCustomerId) {
        // Sync tier from Stripe subscription
        try {
          const subscription = await storage.getCustomerActiveSubscription(user.stripeCustomerId);
          if (subscription) {
            // Extract product ID from subscription items (nested in items.data[0].price.product)
            const items = typeof subscription.items === 'string' ? JSON.parse(subscription.items) : subscription.items;
            const productId = items?.data?.[0]?.price?.product || items?.data?.[0]?.plan?.product;
            const product = await storage.getStripeProduct(productId);
            const tierNum = product?.metadata?.tier ? parseInt(product.metadata.tier) : 1;
            // Always update if tier or subscription ID changed
            if (tierNum !== user.tier || user.stripeSubscriptionId !== subscription.id) {
              user = await storage.updateUserProfile(userId, { 
                tier: tierNum,
                stripeSubscriptionId: subscription.id 
              });
            }
          } else if (user.tier > 1) {
            // No active subscription but user has premium tier - reset to guest
            user = await storage.updateUserProfile(userId, { tier: 1, stripeSubscriptionId: null });
          }
        } catch (syncError) {
          console.error("Error syncing tier from Stripe:", syncError);
        }
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile routes
  app.patch('/api/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      // Enforce minimum age of 21
      if (updates.age !== undefined && updates.age < 21) {
        return res.status(400).json({ message: "You must be at least 21 years old to use ASSAPP" });
      }
      
      // If photoUrl is a data URL, store it as-is (base64 encoded)
      if (updates.photoUrl && typeof updates.photoUrl === 'string' && updates.photoUrl.startsWith('data:')) {
        // Keep it as data URL for now
      }
      
      const user = await storage.updateUserProfile(userId, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Nearby users (Radar)
  app.get('/api/users/nearby', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || !user.latitude || !user.longitude) {
        return res.status(400).json({ message: "Location not set" });
      }

      const radius = parseFloat(req.query.radius as string) || 5;
      const nearbyUsers = await storage.getNearbyUsers(
        user.latitude,
        user.longitude,
        radius,
        userId
      );

      res.json(nearbyUsers);
    } catch (error) {
      console.error("Error fetching nearby users:", error);
      res.status(500).json({ message: "Failed to fetch nearby users" });
    }
  });

  // Verified users (DarkStar Drift)
  app.get('/api/users/verified', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 20;
      const verifiedUsers = await storage.getVerifiedUsers(userId, limit);
      res.json(verifiedUsers);
    } catch (error) {
      console.error("Error fetching verified users:", error);
      res.status(500).json({ message: "Failed to fetch verified users" });
    }
  });

  // Match routes
  app.post('/api/matches', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMatchSchema.parse({
        ...req.body,
        initiatedBy: userId,
      });

      const match = await storage.createMatch(validatedData);
      res.status(201).json(match);
    } catch (error) {
      console.error("Error creating match:", error);
      res.status(500).json({ message: "Failed to create match" });
    }
  });

  app.get('/api/matches', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const matches = await storage.getUserMatches(userId);
      res.json(matches);
    } catch (error) {
      console.error("Error fetching matches:", error);
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  app.patch('/api/matches/:id', isAuthenticated, async (req: any, res) => {
    try {
      const matchId = parseInt(req.params.id);
      const { status } = req.body;

      const match = await storage.updateMatchStatus(matchId, status);
      if (!match) {
        return res.status(404).json({ message: "Match not found" });
      }

      res.json(match);
    } catch (error) {
      console.error("Error updating match:", error);
      res.status(500).json({ message: "Failed to update match" });
    }
  });

  // Message routes
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const sanitizedContent = sanitizeInput(req.body.content);
      if (!sanitizedContent) {
        return res.status(400).json({ message: "Message content is required" });
      }
      
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        content: sanitizedContent,
        senderId: userId,
      });

      const message = await storage.createMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get('/api/matches/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const matchId = parseInt(req.params.id);
      const messages = await storage.getMatchMessages(matchId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Vote routes (BootyVote)
  app.post('/api/votes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertVoteSchema.parse({
        ...req.body,
        voterId: userId,
      });

      const vote = await storage.createVote(validatedData);
      res.status(201).json(vote);
    } catch (error) {
      console.error("Error creating vote:", error);
      res.status(500).json({ message: "Failed to create vote" });
    }
  });

  app.get('/api/votes/leaderboard', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const topUsers = await storage.getTopVotedUsers(limit);
      res.json(topUsers);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.get('/api/votes/:userId/score', async (req, res) => {
    try {
      const userId = req.params.userId;
      const score = await storage.getUserVoteScore(userId);
      res.json({ score });
    } catch (error) {
      console.error("Error fetching vote score:", error);
      res.status(500).json({ message: "Failed to fetch vote score" });
    }
  });

  // Theater room routes
  app.get('/api/theater/rooms', async (req, res) => {
    try {
      const rooms = await storage.getAllTheaterRooms();
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching theater rooms:", error);
      res.status(500).json({ message: "Failed to fetch theater rooms" });
    }
  });

  app.get('/api/theater/rooms/:id', async (req, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const room = await storage.getTheaterRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      console.error("Error fetching theater room:", error);
      res.status(500).json({ message: "Failed to fetch theater room" });
    }
  });

  app.post('/api/theater/rooms', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertTheaterRoomSchema.parse({
        ...req.body,
        hostId: userId,
      });
      const room = await storage.createTheaterRoom(validatedData);
      res.status(201).json(room);
    } catch (error) {
      console.error("Error creating theater room:", error);
      res.status(500).json({ message: "Failed to create theater room" });
    }
  });

  app.patch('/api/theater/rooms/:id', isAuthenticated, async (req: any, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const room = await storage.getTheaterRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      if (room.hostId !== userId) {
        return res.status(403).json({ message: "Only the host can update this room" });
      }

      const validatedData = insertTheaterRoomSchema.partial().parse(req.body);
      const updatedRoom = await storage.updateTheaterRoom(roomId, validatedData);
      res.json(updatedRoom);
    } catch (error) {
      console.error("Error updating theater room:", error);
      res.status(500).json({ message: "Failed to update theater room" });
    }
  });

  app.delete('/api/theater/rooms/:id', isAuthenticated, async (req: any, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const room = await storage.getTheaterRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      if (room.hostId !== userId) {
        return res.status(403).json({ message: "Only the host can delete this room" });
      }

      await storage.deleteTheaterRoom(roomId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting theater room:", error);
      res.status(500).json({ message: "Failed to delete theater room" });
    }
  });

  // Theater message routes
  app.get('/api/theater/rooms/:id/messages', async (req, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 100;
      const messages = await storage.getTheaterRoomMessages(roomId, limit);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching theater messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/theater/rooms/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const userId = req.user.claims.sub;
      
      const room = await storage.getTheaterRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const sanitizedContent = sanitizeInput(req.body.content);
      if (!sanitizedContent) {
        return res.status(400).json({ message: "Message content is required" });
      }

      const validatedData = insertTheaterMessageSchema.parse({
        roomId,
        userId,
        content: sanitizedContent,
      });

      const message = await storage.createTheaterMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating theater message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Pool Party routes
  app.get('/api/pool-party/attendees', async (req, res) => {
    try {
      const isPride = req.query.pride === 'true';
      const attendees = await storage.getPoolPartyAttendees(isPride);
      
      // Get vote counts for each attendee
      const attendeesWithVotes = await Promise.all(
        attendees.map(async (attendee) => {
          const voteCount = await storage.getAttendeeVoteCount(attendee.id, isPride);
          return { ...attendee, voteCount };
        })
      );
      
      res.json(attendeesWithVotes);
    } catch (error) {
      console.error("Error fetching pool party attendees:", error);
      res.status(500).json({ message: "Failed to fetch attendees" });
    }
  });

  app.post('/api/pool-party/vote', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { attendeeId, isPride } = req.body;
      
      // Check if user already voted
      const hasVoted = await storage.hasUserVoted(userId, attendeeId, isPride || false);
      if (hasVoted) {
        return res.status(400).json({ message: "You have already voted for this attendee" });
      }

      // Determine vote count based on tier (1 = Guest, 2 = The Taint, 3 = Just The Tip, 4 = DarkStarVerified)
      const voteCount = user.tier === 4 ? 3 : user.tier === 3 ? 2 : 1;

      const validatedData = insertPoolPartyVoteSchema.parse({
        voterId: userId,
        attendeeId,
        voteCount,
        isPride: isPride || false,
      });

      const vote = await storage.createPoolPartyVote(validatedData);
      res.status(201).json({ vote, voteCount });
    } catch (error) {
      console.error("Error creating pool party vote:", error);
      res.status(500).json({ message: "Failed to vote" });
    }
  });

  app.post('/api/pool-party/suggestion', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { content, isPride } = req.body;

      const sanitizedContent = sanitizeInput(content);
      if (!sanitizedContent) {
        return res.status(400).json({ message: "Suggestion content is required" });
      }

      const validatedData = insertPoolPartySuggestionSchema.parse({
        userId,
        content: sanitizedContent,
        isPride: isPride || false,
      });

      const suggestion = await storage.createPoolPartySuggestion(validatedData);
      res.status(201).json(suggestion);
    } catch (error) {
      console.error("Error creating suggestion:", error);
      res.status(500).json({ message: "Failed to submit suggestion" });
    }
  });

  app.get('/api/pool-party/suggestions', async (req, res) => {
    try {
      const isPride = req.query.pride === 'true';
      const suggestions = await storage.getPoolPartySuggestions(isPride);
      res.json(suggestions);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      res.status(500).json({ message: "Failed to fetch suggestions" });
    }
  });

  // DarkStar Verification routes
  app.post('/api/verification/request', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user already has a pending request
      const existingRequest = await storage.getUserVerificationRequest(userId);
      if (existingRequest && existingRequest.status === 'pending') {
        return res.status(400).json({ message: "You already have a pending verification request" });
      }

      const { username, imageData } = req.body;

      const validatedData = insertVerificationRequestSchema.parse({
        userId,
        username,
        imageData,
        status: 'pending',
      });

      const request = await storage.createVerificationRequest(validatedData);
      
      // Mark user as having pending verification
      await storage.updateUserProfile(userId, { verificationPending: true });

      res.status(201).json({ 
        message: "Verification request submitted. Review can take up to 72 hours.",
        request 
      });
    } catch (error) {
      console.error("Error creating verification request:", error);
      res.status(500).json({ message: "Failed to submit verification request" });
    }
  });

  app.get('/api/verification/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const request = await storage.getUserVerificationRequest(userId);
      
      if (!request) {
        return res.json({ hasRequest: false });
      }

      res.json({ 
        hasRequest: true, 
        status: request.status,
        createdAt: request.createdAt,
        reviewedAt: request.reviewedAt
      });
    } catch (error) {
      console.error("Error fetching verification status:", error);
      res.status(500).json({ message: "Failed to fetch verification status" });
    }
  });

  // Pride community toggle
  app.patch('/api/profile/pride', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { isPride } = req.body;
      
      const user = await storage.updateUserProfile(userId, { isPride });
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error updating pride status:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Stripe routes - connection:conn_stripe_01KCF5XEX2C8H08640BPGQTC7F
  app.get('/api/stripe/config', async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Error fetching Stripe config:", error);
      res.status(500).json({ message: "Failed to fetch Stripe configuration" });
    }
  });

  app.get('/api/stripe/products', async (req, res) => {
    try {
      const products = await storage.listStripeProducts();
      res.json({ data: products });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/stripe/products-with-prices', async (req, res) => {
    try {
      const rows = await storage.listStripeProductsWithPrices();

      const productsMap = new Map();
      for (const row of rows) {
        if (!productsMap.has(row.product_id)) {
          productsMap.set(row.product_id, {
            id: row.product_id,
            name: row.product_name,
            description: row.product_description,
            active: row.product_active,
            metadata: row.product_metadata,
            prices: []
          });
        }
        if (row.price_id) {
          productsMap.get(row.product_id).prices.push({
            id: row.price_id,
            unit_amount: row.unit_amount,
            currency: row.currency,
            recurring: row.recurring,
            active: row.price_active,
          });
        }
      }

      res.json({ data: Array.from(productsMap.values()) });
    } catch (error) {
      console.error("Error fetching products with prices:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/stripe/subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.stripeSubscriptionId) {
        return res.json({ subscription: null });
      }

      const subscription = await storage.getStripeSubscription(user.stripeSubscriptionId);
      res.json({ subscription });
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  app.post('/api/stripe/checkout', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const { priceId } = req.body;

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!priceId) {
        return res.status(400).json({ message: "Price ID is required" });
      }

      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripeService.createCustomer(user.email || '', userId);
        await storage.updateUserStripeInfo(userId, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }

      const price = await storage.getStripePrice(priceId);
      let requiresVerification = false;
      
      if (price?.product_id) {
        const product = await storage.getStripeProduct(price.product_id);
        if (product?.metadata?.requiresVerification === 'true') {
          requiresVerification = true;
        }
      }

      const successUrl = requiresVerification 
        ? `${req.protocol}://${req.get('host')}/checkout/success?verification=required`
        : `${req.protocol}://${req.get('host')}/checkout/success`;

      const session = await stripeService.createCheckoutSession(
        customerId,
        priceId,
        successUrl,
        `${req.protocol}://${req.get('host')}/checkout/cancel`,
        { requiresVerification }
      );

      res.json({ url: session.url, requiresVerification });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post('/api/stripe/portal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user?.stripeCustomerId) {
        return res.status(400).json({ message: "No Stripe customer found" });
      }

      const session = await stripeService.createCustomerPortalSession(
        user.stripeCustomerId,
        `${req.protocol}://${req.get('host')}/profile`
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating portal session:", error);
      res.status(500).json({ message: "Failed to create portal session" });
    }
  });

  app.post('/api/stripe/identity/start', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripeService.createCustomer(user.email || '', userId);
        await storage.updateUserStripeInfo(userId, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }

      const session = await stripeService.createIdentityVerificationSession(
        userId,
        customerId,
        `${req.protocol}://${req.get('host')}/verification/complete`
      );

      res.json({ url: session.url, sessionId: session.id });
    } catch (error) {
      console.error("Error creating identity session:", error);
      res.status(500).json({ message: "Failed to start identity verification" });
    }
  });

  app.get('/api/stripe/identity/status/:sessionId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.params;
      const session = await stripeService.getVerificationSession(sessionId);
      
      if (session.metadata?.userId !== userId) {
        return res.status(403).json({ message: "This verification session does not belong to you" });
      }
      
      if (session.status === 'verified') {
        await storage.updateUserProfile(userId, { 
          ageVerified: true, 
          ageVerifiedAt: new Date() 
        });
      }
      
      res.json({ 
        status: session.status,
        lastVerificationReport: session.last_verification_report,
      });
    } catch (error) {
      console.error("Error fetching identity session:", error);
      res.status(500).json({ message: "Failed to fetch identity status" });
    }
  });

  app.post('/api/stripe/identity/complete', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const { sessionId } = req.body;

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!sessionId) {
        return res.status(400).json({ message: "Session ID is required" });
      }

      const session = await stripeService.getVerificationSession(sessionId);
      
      if (session.metadata?.userId !== userId) {
        return res.status(403).json({ message: "This verification session does not belong to you" });
      }

      const isVerified = session.status === 'verified';

      if (isVerified) {
        // CRITICAL: Capture payment FIRST before upgrading user
        // Only upgrade if capture succeeds to prevent granting access without payment
        if (user.pendingPaymentIntentId) {
          try {
            await stripeService.capturePaymentIntent(user.pendingPaymentIntentId);
          } catch (captureError) {
            console.error("Error capturing payment:", captureError);
            // Payment capture failed - do NOT upgrade user
            return res.status(402).json({ 
              success: false, 
              verified: true,
              message: "Verification passed but payment capture failed. Please contact support.",
            });
          }
        }

        // Payment captured successfully (or no pending payment) - now upgrade user
        await storage.updateUserProfile(userId, { 
          ageVerified: true, 
          ageVerifiedAt: new Date(),
          verificationPending: false,
          tier: 4,
          verified: true,
        });

        if (user.pendingSubscriptionId) {
          await storage.updateUserStripeInfo(userId, { 
            stripeSubscriptionId: user.pendingSubscriptionId,
          });
        }

        await storage.updateUserStripeInfo(userId, {
          pendingPaymentIntentId: null,
          pendingSubscriptionId: null,
        });

        res.json({ 
          success: true, 
          verified: true,
          message: "Verification successful! Welcome to DarkStarVerified.",
          tier: 4,
        });
      } else {
        await storage.updateUserProfile(userId, { 
          verificationPending: false,
        });

        if (user.pendingPaymentIntentId) {
          try {
            await stripeService.cancelPaymentIntent(user.pendingPaymentIntentId);
          } catch (cancelError) {
            console.error("Error canceling payment:", cancelError);
          }
        }

        if (user.pendingSubscriptionId) {
          try {
            await stripeService.cancelSubscription(user.pendingSubscriptionId);
          } catch (subError) {
            console.error("Error canceling subscription:", subError);
          }
        }

        await storage.updateUserStripeInfo(userId, {
          pendingPaymentIntentId: null,
          pendingSubscriptionId: null,
        });

        res.json({ 
          success: true, 
          verified: false,
          message: "Verification failed. Your payment has been refunded.",
        });
      }
    } catch (error) {
      console.error("Error completing verification:", error);
      res.status(500).json({ message: "Failed to complete verification" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for theater real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/theater" });

  wss.on("connection", (ws) => {
    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case "join": {
            const { roomId, userId, userName } = message;
            theaterClients.set(ws, { ws, roomId, userId, userName });
            
            const roomClients = [...theaterClients.values()].filter(c => c.roomId === roomId);
            const userList = roomClients.map(c => ({ userId: c.userId, userName: c.userName }));
            
            roomClients.forEach(client => {
              if (client.ws.readyState === WebSocket.OPEN) {
                client.ws.send(JSON.stringify({ type: "users", users: userList }));
              }
            });
            break;
          }

          case "chat": {
            const client = theaterClients.get(ws);
            if (!client) return;

            const sanitizedContent = sanitizeInput(message.content);
            if (!sanitizedContent) return;

            const chatMessage = {
              type: "chat",
              userId: client.userId,
              userName: client.userName,
              content: sanitizedContent,
              timestamp: new Date().toISOString(),
            };

            if (client.userId) {
              try {
                await storage.createTheaterMessage({
                  roomId: client.roomId,
                  userId: client.userId,
                  content: sanitizedContent,
                });
              } catch (dbError) {
                console.error("Failed to save theater message:", dbError);
              }
            }

            const roomClients = [...theaterClients.values()].filter(c => c.roomId === client.roomId);
            roomClients.forEach(c => {
              if (c.ws.readyState === WebSocket.OPEN) {
                c.ws.send(JSON.stringify(chatMessage));
              }
            });
            break;
          }

          case "leave": {
            theaterClients.delete(ws);
            break;
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      const client = theaterClients.get(ws);
      if (client) {
        const roomId = client.roomId;
        theaterClients.delete(ws);
        
        const roomClients = [...theaterClients.values()].filter(c => c.roomId === roomId);
        const userList = roomClients.map(c => ({ userId: c.userId, userName: c.userName }));
        
        roomClients.forEach(c => {
          if (c.ws.readyState === WebSocket.OPEN) {
            c.ws.send(JSON.stringify({ type: "users", users: userList }));
          }
        });
      }
    });
  });

  return httpServer;
}
