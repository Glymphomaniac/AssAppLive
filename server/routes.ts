import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertMatchSchema, insertMessageSchema, insertVoteSchema, insertTheaterRoomSchema, insertTheaterMessageSchema } from "@shared/schema";
import { stripeService } from "./stripeService";
import { getStripePublishableKey } from "./stripeClient";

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
      const user = await storage.getUser(userId);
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
      const validatedData = insertMessageSchema.parse({
        ...req.body,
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

      const validatedData = insertTheaterMessageSchema.parse({
        roomId,
        userId,
        content: req.body.content,
      });

      const message = await storage.createTheaterMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating theater message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Stripe routes
  app.get('/api/stripe/publishable-key', async (req, res) => {
    try {
      const key = await getStripePublishableKey();
      res.json({ publishableKey: key });
    } catch (error) {
      console.error("Error getting Stripe publishable key:", error);
      res.status(500).json({ message: "Failed to get Stripe key" });
    }
  });

  app.get('/api/stripe/products', async (req, res) => {
    try {
      const products = await storage.listProducts();
      res.json({ data: products });
    } catch (error) {
      console.error("Error listing products:", error);
      res.status(500).json({ message: "Failed to list products" });
    }
  });

  app.get('/api/stripe/products-with-prices', async (req, res) => {
    try {
      const rows = await storage.listProductsWithPrices();
      const productsMap = new Map();
      for (const row of rows as any[]) {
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
      console.error("Error listing products with prices:", error);
      res.status(500).json({ message: "Failed to list products" });
    }
  });

  app.get('/api/stripe/prices', async (req, res) => {
    try {
      const prices = await storage.listPrices();
      res.json({ data: prices });
    } catch (error) {
      console.error("Error listing prices:", error);
      res.status(500).json({ message: "Failed to list prices" });
    }
  });

  app.post('/api/stripe/checkout', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { priceId } = req.body;
      if (!priceId) {
        return res.status(400).json({ message: "Price ID required" });
      }

      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripeService.createCustomer(user.email || "", userId);
        await storage.updateUserStripeInfo(userId, { stripeCustomerId: customer.id });
        customerId = customer.id;
      }

      const session = await stripeService.createCheckoutSession(
        customerId,
        priceId,
        `${req.protocol}://${req.get("host")}/checkout/success`,
        `${req.protocol}://${req.get("host")}/checkout/cancel`
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post('/api/stripe/customer-portal', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user?.stripeCustomerId) {
        return res.status(400).json({ message: "No Stripe customer found" });
      }

      const session = await stripeService.createCustomerPortalSession(
        user.stripeCustomerId,
        `${req.protocol}://${req.get("host")}/app`
      );

      res.json({ url: session.url });
    } catch (error) {
      console.error("Error creating customer portal session:", error);
      res.status(500).json({ message: "Failed to create portal session" });
    }
  });

  app.get('/api/stripe/subscription', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user?.stripeSubscriptionId) {
        return res.json({ subscription: null });
      }

      const subscription = await storage.getSubscription(user.stripeSubscriptionId);
      res.json({ subscription });
    } catch (error) {
      console.error("Error fetching subscription:", error);
      res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  // Stripe Identity routes for ID verification
  app.post('/api/stripe/identity/create-session', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const session = await stripeService.createIdentityVerificationSession(userId);
      
      await storage.updateUserStripeInfo(userId, { idVerificationStatus: "pending" });
      
      res.json({ url: session.url, sessionId: session.id });
    } catch (error) {
      console.error("Error creating identity verification session:", error);
      res.status(500).json({ message: "Failed to create verification session" });
    }
  });

  app.get('/api/stripe/identity/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json({ status: user?.idVerificationStatus || "unverified" });
    } catch (error) {
      console.error("Error fetching verification status:", error);
      res.status(500).json({ message: "Failed to fetch verification status" });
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

            const chatMessage = {
              type: "chat",
              userId: client.userId,
              userName: client.userName,
              content: message.content,
              timestamp: new Date().toISOString(),
            };

            if (client.userId) {
              await storage.createTheaterMessage({
                roomId: client.roomId,
                userId: client.userId,
                content: message.content,
              });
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
