import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertMatchSchema, 
  insertMessageSchema, 
  insertVoteSchema,
  insertReportSchema,
  insertBlockSchema,
  insertPeerAttestationSchema,
} from "@shared/schema";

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

  // Logout endpoint
  app.post('/api/logout', (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        console.error("Error destroying session:", err);
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.clearCookie('connect.sid');
      res.json({ message: "Logged out successfully" });
    });
  });

  // ===== INVITE CODE ROUTES =====
  
  // Generate a new invite code
  app.post('/api/invites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Check if user has invites remaining
      if (user.invitesRemaining <= 0) {
        return res.status(400).json({ message: "No invites remaining. Invites reset monthly." });
      }
      
      const inviteCode = await storage.createInviteCode({
        createdById: userId,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        codeType: req.body.codeType || "standard",
        domain: req.body.domain,
      });
      
      res.status(201).json(inviteCode);
    } catch (error) {
      console.error("Error creating invite code:", error);
      res.status(500).json({ message: "Failed to create invite code" });
    }
  });

  // Get user's invite codes
  app.get('/api/invites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const codes = await storage.getUserInviteCodes(userId);
      const user = await storage.getUser(userId);
      
      res.json({
        codes,
        remaining: user?.invitesRemaining || 0,
        inviteTrustScore: user?.inviteTrustScore || 100,
      });
    } catch (error) {
      console.error("Error fetching invite codes:", error);
      res.status(500).json({ message: "Failed to fetch invite codes" });
    }
  });

  // Validate an invite code (before sign up)
  app.get('/api/invites/validate/:code', async (req, res) => {
    try {
      const code = req.params.code.toUpperCase();
      const inviteCode = await storage.getInviteCode(code);
      
      if (!inviteCode) {
        return res.status(404).json({ valid: false, message: "Invalid invite code" });
      }
      
      if (inviteCode.usedById) {
        return res.status(400).json({ valid: false, message: "Invite code already used" });
      }
      
      if (new Date(inviteCode.expiresAt) < new Date()) {
        return res.status(400).json({ valid: false, message: "Invite code expired" });
      }
      
      res.json({ valid: true, codeType: inviteCode.codeType });
    } catch (error) {
      console.error("Error validating invite code:", error);
      res.status(500).json({ message: "Failed to validate invite code" });
    }
  });

  // Redeem an invite code
  app.post('/api/invites/redeem', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { code } = req.body;
      
      if (!code) {
        return res.status(400).json({ message: "Invite code required" });
      }
      
      const inviteCode = await storage.redeemInviteCode(code.toUpperCase(), userId);
      
      if (!inviteCode) {
        return res.status(400).json({ message: "Invalid, expired, or already used invite code" });
      }
      
      // Recalculate user's trust score with invite lineage bonus
      await storage.updateUserTrustScore(userId);
      
      res.json({ success: true, inviteCode });
    } catch (error) {
      console.error("Error redeeming invite code:", error);
      res.status(500).json({ message: "Failed to redeem invite code" });
    }
  });

  // ===== TRUST & VERIFICATION ROUTES =====
  
  // Get user's trust info
  app.get('/api/trust', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const proofs = await storage.getUserVerificationProofs(userId);
      const attestations = await storage.getUserAttestations(userId);
      
      res.json({
        trustScore: user?.trustScore || 0,
        trustTier: user?.trustTier || "basic",
        proofs: {
          photoVerified: user?.photoVerified || false,
          ageVerified: user?.ageVerified || false,
          workEmailVerified: user?.workEmailVerified || false,
          eventVerified: user?.eventVerified || false,
          peerAttestations: user?.peerAttestations || 0,
        },
        verificationHistory: proofs,
        attestations,
      });
    } catch (error) {
      console.error("Error fetching trust info:", error);
      res.status(500).json({ message: "Failed to fetch trust info" });
    }
  });

  // Submit photo verification (selfie)
  app.post('/api/verify/photo', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { selfieImageUrl } = req.body;
      
      if (!selfieImageUrl) {
        return res.status(400).json({ message: "Selfie image required" });
      }
      
      // Update user with photo verification
      await storage.updateUserProfile(userId, {
        photoVerified: true,
        photoVerifiedAt: new Date(),
        selfieImageUrl,
      });
      
      // Create verification proof record
      await storage.createVerificationProof({
        userId,
        proofType: "photo_liveness",
        status: "verified",
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      });
      
      // Recalculate trust score
      const user = await storage.updateUserTrustScore(userId);
      
      res.json({ success: true, trustScore: user?.trustScore });
    } catch (error) {
      console.error("Error verifying photo:", error);
      res.status(500).json({ message: "Failed to verify photo" });
    }
  });

  // Submit work email verification
  app.post('/api/verify/work-email', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Work email required" });
      }
      
      // Extract domain
      const domain = email.split('@')[1];
      const validDomains = ['edu', 'gov', 'org'];
      const isValidWorkDomain = validDomains.some(d => domain.endsWith(`.${d}`)) || 
                                 !['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'].includes(domain);
      
      if (!isValidWorkDomain) {
        return res.status(400).json({ message: "Please use a work or education email" });
      }
      
      // Update user with work email verification
      await storage.updateUserProfile(userId, {
        workEmailVerified: true,
        workEmailDomain: domain,
      });
      
      // Create verification proof record
      await storage.createVerificationProof({
        userId,
        proofType: "work_email",
        status: "verified",
        metadata: { domain },
      });
      
      // Recalculate trust score
      const user = await storage.updateUserTrustScore(userId);
      
      res.json({ success: true, trustScore: user?.trustScore, domain });
    } catch (error) {
      console.error("Error verifying work email:", error);
      res.status(500).json({ message: "Failed to verify work email" });
    }
  });

  // Peer attestation (vouch for someone)
  app.post('/api/attest', isAuthenticated, async (req: any, res) => {
    try {
      const attesterId = req.user.claims.sub;
      const validatedData = insertPeerAttestationSchema.parse({
        ...req.body,
        attesterId,
      });
      
      // Can't attest for yourself
      if (attesterId === validatedData.targetId) {
        return res.status(400).json({ message: "Cannot attest for yourself" });
      }
      
      const attestation = await storage.createPeerAttestation(validatedData);
      res.status(201).json(attestation);
    } catch (error) {
      console.error("Error creating attestation:", error);
      res.status(500).json({ message: "Failed to create attestation" });
    }
  });

  // ===== BLOCK & REPORT ROUTES =====
  
  // Report a user
  app.post('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const reporterId = req.user.claims.sub;
      const validatedData = insertReportSchema.parse({
        ...req.body,
        reporterId,
      });
      
      // Can't report yourself
      if (reporterId === validatedData.targetId) {
        return res.status(400).json({ message: "Cannot report yourself" });
      }
      
      const report = await storage.createReport(validatedData);
      res.status(201).json({ success: true, reportId: report.id });
    } catch (error) {
      console.error("Error creating report:", error);
      res.status(500).json({ message: "Failed to create report" });
    }
  });

  // Block a user
  app.post('/api/blocks', isAuthenticated, async (req: any, res) => {
    try {
      const blockerId = req.user.claims.sub;
      const validatedData = insertBlockSchema.parse({
        ...req.body,
        blockerId,
      });
      
      // Can't block yourself
      if (blockerId === validatedData.blockedId) {
        return res.status(400).json({ message: "Cannot block yourself" });
      }
      
      const block = await storage.createBlock(validatedData);
      res.status(201).json({ success: true });
    } catch (error) {
      console.error("Error creating block:", error);
      res.status(500).json({ message: "Failed to block user" });
    }
  });

  // Unblock a user
  app.delete('/api/blocks/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const blockerId = req.user.claims.sub;
      const blockedId = req.params.userId;
      
      await storage.removeBlock(blockerId, blockedId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error removing block:", error);
      res.status(500).json({ message: "Failed to unblock user" });
    }
  });

  // Get blocked users
  app.get('/api/blocks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const blocks = await storage.getUserBlocks(userId);
      res.json(blocks);
    } catch (error) {
      console.error("Error fetching blocks:", error);
      res.status(500).json({ message: "Failed to fetch blocks" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
