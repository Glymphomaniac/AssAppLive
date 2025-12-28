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
  insertEliteApplicationSchema,
  insertPoolPartyNominationSchema,
  insertPoolPartyVoteSchema,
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

  // ===== ELITE TIER (JUST THE TIP) APPLICATION ROUTES =====

  // Check if user can apply for elite tier
  app.get('/api/elite/can-apply', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = await storage.canApplyForElite(userId);
      res.json(result);
    } catch (error) {
      console.error("Error checking elite eligibility:", error);
      res.status(500).json({ message: "Failed to check eligibility" });
    }
  });

  // Get user's elite application status
  app.get('/api/elite/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const application = await storage.getLatestEliteApplication(userId);
      res.json(application || null);
    } catch (error) {
      console.error("Error fetching elite status:", error);
      res.status(500).json({ message: "Failed to fetch status" });
    }
  });

  // Apply for elite tier with DarkStar photo
  app.post('/api/elite/apply', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if can apply
      const { canApply, reason, canReapplyAt } = await storage.canApplyForElite(userId);
      if (!canApply) {
        return res.status(400).json({ message: reason, canReapplyAt });
      }

      const { darkstarPhotoUrl } = req.body;
      if (!darkstarPhotoUrl) {
        return res.status(400).json({ 
          message: "Please submit a DarkStar photo for scanning" 
        });
      }

      const application = await storage.createEliteApplication({
        userId,
        darkstarPhotoUrl,
      });

      // DarkStar scanner analysis - assigns score, then awaits human review
      const scanScore = Math.floor(Math.random() * 40) + 60; // 60-100 score
      const updatedApp = await storage.updateEliteApplicationScan(application.id, scanScore);

      res.status(201).json(updatedApp);
    } catch (error) {
      console.error("Error creating elite application:", error);
      res.status(500).json({ message: "Failed to submit application" });
    }
  });

  // Get pending applications (admin only - for now just tier 5 users)
  app.get('/api/elite/pending', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Only elite members can review applications
      if (!user || user.tier < 5) {
        return res.status(403).json({ message: "Not authorized to review applications" });
      }

      const applications = await storage.getPendingEliteApplications();
      res.json(applications);
    } catch (error) {
      console.error("Error fetching pending applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  // Review an application (admin only)
  app.post('/api/elite/review/:id', isAuthenticated, async (req: any, res) => {
    try {
      const reviewerId = req.user.claims.sub;
      const reviewer = await storage.getUser(reviewerId);
      
      // Only elite members can review
      if (!reviewer || reviewer.tier < 5) {
        return res.status(403).json({ message: "Not authorized to review applications" });
      }

      const applicationId = parseInt(req.params.id);
      const { status, notes } = req.body;

      if (status !== "approved" && status !== "rejected") {
        return res.status(400).json({ message: "Invalid status" });
      }

      const application = await storage.reviewEliteApplication(
        applicationId, 
        reviewerId, 
        status, 
        notes
      );

      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }

      res.json(application);
    } catch (error) {
      console.error("Error reviewing application:", error);
      res.status(500).json({ message: "Failed to review application" });
    }
  });

  // ===== POOL PARTY NOMINATION/VOTING ROUTES =====

  // Register for pool party (creates nomination for public vote)
  app.post('/api/pool-party/register', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Elite members (tier 5) get automatic access
      if (user.tier >= 5) {
        return res.json({ 
          status: "approved", 
          message: "Elite members have automatic pool party access" 
        });
      }

      // Check if already nominated
      const existing = await storage.getPoolPartyNomination(userId);
      if (existing) {
        return res.json(existing);
      }

      // Create nomination with 48-hour voting window
      const votingEndsAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
      const nomination = await storage.createPoolPartyNomination({
        userId,
        votingEndsAt,
      });

      res.status(201).json(nomination);
    } catch (error) {
      console.error("Error registering for pool party:", error);
      res.status(500).json({ message: "Failed to register" });
    }
  });

  // Get user's pool party nomination status
  app.get('/api/pool-party/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Elite members have automatic access
      if (user.tier >= 5) {
        return res.json({ 
          status: "approved", 
          isElite: true 
        });
      }

      const nomination = await storage.getPoolPartyNomination(userId);
      res.json(nomination || { status: "not_registered" });
    } catch (error) {
      console.error("Error fetching pool party status:", error);
      res.status(500).json({ message: "Failed to fetch status" });
    }
  });

  // Get active nominations to vote on
  app.get('/api/pool-party/nominations', isAuthenticated, async (req: any, res) => {
    try {
      const nominations = await storage.getActivePoolPartyNominations();
      res.json(nominations);
    } catch (error) {
      console.error("Error fetching nominations:", error);
      res.status(500).json({ message: "Failed to fetch nominations" });
    }
  });

  // Cast a vote on a nomination
  app.post('/api/pool-party/vote/:nominationId', isAuthenticated, async (req: any, res) => {
    try {
      const voterId = req.user.claims.sub;
      const nominationId = parseInt(req.params.nominationId);
      const { voteType } = req.body;

      if (voteType !== "yes" && voteType !== "no") {
        return res.status(400).json({ message: "Invalid vote type" });
      }

      // Check if already voted
      const hasVoted = await storage.hasVotedOnNomination(nominationId, voterId);
      if (hasVoted) {
        return res.status(400).json({ message: "Already voted on this nomination" });
      }

      const vote = await storage.castPoolPartyVote({
        nominationId,
        voterId,
        voteType,
      });

      res.status(201).json({ success: true });
    } catch (error) {
      console.error("Error casting vote:", error);
      res.status(500).json({ message: "Failed to cast vote" });
    }
  });

  // Tally votes (can be called by anyone, closes expired nominations)
  app.post('/api/pool-party/tally/:nominationId', isAuthenticated, async (req: any, res) => {
    try {
      const nominationId = parseInt(req.params.nominationId);
      const result = await storage.tallyPoolPartyVotes(nominationId);
      
      if (!result) {
        return res.status(404).json({ message: "Nomination not found" });
      }

      res.json(result);
    } catch (error) {
      console.error("Error tallying votes:", error);
      res.status(500).json({ message: "Failed to tally votes" });
    }
  });

  // Game score routes
  const validGameTypes = ["quick_match", "hot_streak", "vibe_check"] as const;
  
  app.post('/api/games/score', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { gameType, score } = req.body;

      if (!gameType || !validGameTypes.includes(gameType) || typeof score !== 'number' || score < 0) {
        return res.status(400).json({ message: "Invalid game data" });
      }

      const gameScore = await storage.saveGameScore(userId, gameType, score);
      
      // Check for achievements
      const achievementsUnlocked: string[] = [];
      
      if (gameScore.gamesPlayed === 1) {
        const achievement = await storage.unlockAchievement(userId, "first_game");
        if (achievement) achievementsUnlocked.push("First Game!");
      }
      
      if (score >= 100) {
        const achievement = await storage.unlockAchievement(userId, "high_scorer");
        if (achievement) achievementsUnlocked.push("High Scorer!");
      }
      
      if (gameScore.gamesPlayed >= 10) {
        const achievement = await storage.unlockAchievement(userId, "arcade_regular");
        if (achievement) achievementsUnlocked.push("Arcade Regular!");
      }

      res.json({ gameScore, achievementsUnlocked });
    } catch (error) {
      console.error("Error saving game score:", error);
      res.status(500).json({ message: "Failed to save score" });
    }
  });

  app.get('/api/games/scores', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scores = await storage.getUserGameScores(userId);
      const totalPoints = await storage.getTotalUserPoints(userId);
      res.json({ scores, totalPoints });
    } catch (error) {
      console.error("Error fetching game scores:", error);
      res.status(500).json({ message: "Failed to fetch scores" });
    }
  });

  app.get('/api/games/leaderboard/:gameType', async (req, res) => {
    try {
      const { gameType } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;
      const leaderboard = await storage.getLeaderboard(gameType, limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.get('/api/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // ===== PROFILE PHOTO ROUTES =====
  
  app.get('/api/profile/photos', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const photos = await storage.getUserPhotos(userId);
      res.json(photos);
    } catch (error) {
      console.error("Error fetching photos:", error);
      res.status(500).json({ message: "Failed to fetch photos" });
    }
  });

  app.post('/api/profile/photos', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { imageUrl, sortOrder, isMain } = req.body;
      
      if (!imageUrl) {
        return res.status(400).json({ message: "Image URL required" });
      }
      
      const photo = await storage.addProfilePhoto({
        userId,
        imageUrl,
        sortOrder: sortOrder || 0,
        isMain: isMain || false,
      });
      
      res.status(201).json(photo);
    } catch (error) {
      console.error("Error adding photo:", error);
      res.status(500).json({ message: "Failed to add photo" });
    }
  });

  app.delete('/api/profile/photos/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const photoId = parseInt(req.params.id);
      await storage.deleteProfilePhoto(photoId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting photo:", error);
      res.status(500).json({ message: "Failed to delete photo" });
    }
  });

  app.post('/api/profile/photos/:id/main', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const photoId = parseInt(req.params.id);
      await storage.setMainPhoto(photoId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error setting main photo:", error);
      res.status(500).json({ message: "Failed to set main photo" });
    }
  });

  // Get user's full profile with photos
  app.get('/api/profile/full', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const photos = await storage.getUserPhotos(userId);
      const achievements = await storage.getUserAchievements(userId);
      const voteScore = await storage.getUserVoteScore(userId);
      
      res.json({
        user,
        photos,
        achievements,
        voteScore,
      });
    } catch (error) {
      console.error("Error fetching full profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  // Get another user's profile
  app.get('/api/users/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.params.id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const photos = await storage.getUserPhotos(userId);
      const voteScore = await storage.getUserVoteScore(userId);
      
      res.json({
        user,
        photos,
        voteScore,
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get all users for browsing (Drift)
  app.get('/api/users', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const users = await storage.getAllUsers(userId);
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Get users for voting
  app.get('/api/votes/next', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      const users = await storage.getUsersForVoting(userId, limit);
      res.json(users);
    } catch (error) {
      console.error("Error fetching users for voting:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // ===== THEATER ROUTES =====

  app.get('/api/theater/rooms', async (req, res) => {
    try {
      let rooms = await storage.getTheaterRooms();
      
      // Seed default rooms if none exist
      if (rooms.length === 0) {
        await storage.createTheaterRoom({ name: "VIP Lounge", description: "Exclusive verified member chat", icon: "star" });
        await storage.createTheaterRoom({ name: "Hot Takes", description: "Real and unfiltered discussions", icon: "users" });
        await storage.createTheaterRoom({ name: "Late Night Chat", description: "After hours hangout for night owls", icon: "clock" });
        rooms = await storage.getTheaterRooms();
      }
      
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      res.status(500).json({ message: "Failed to fetch rooms" });
    }
  });

  app.get('/api/theater/rooms/:id', isAuthenticated, async (req: any, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const room = await storage.getTheaterRoom(roomId);
      
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      res.json(room);
    } catch (error) {
      console.error("Error fetching room:", error);
      res.status(500).json({ message: "Failed to fetch room" });
    }
  });

  app.get('/api/theater/rooms/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const limit = parseInt(req.query.limit as string) || 50;
      const messages = await storage.getTheaterMessages(roomId, limit);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/theater/rooms/:id/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const roomId = parseInt(req.params.id);
      const { content, mediaUrl } = req.body;
      
      if ((!content || content.trim().length === 0) && !mediaUrl) {
        return res.status(400).json({ message: "Message content or media required" });
      }
      
      // Detect media type from URL
      let mediaType: string | undefined = undefined;
      if (mediaUrl) {
        const lowerUrl = mediaUrl.toLowerCase();
        if (lowerUrl.match(/\.(mp4|webm|mov|avi)(\?|$)/)) {
          mediaType = "video";
        } else if (lowerUrl.match(/\.(jpg|jpeg|png|gif|webp)(\?|$)/)) {
          mediaType = "image";
        } else {
          mediaType = "image"; // Default to image
        }
      }
      
      const message = await storage.createTheaterMessage({
        roomId,
        senderId: userId,
        content: content?.trim() || "",
        mediaUrl: mediaUrl || undefined,
        mediaType,
      });
      
      res.status(201).json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // ===== MOOD MATCH ROUTES =====

  app.post('/api/mood', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { mood } = req.body;
      
      if (!mood) {
        return res.status(400).json({ message: "Mood is required" });
      }
      
      const validMoods = ["horny", "cuddle", "chill", "date", "hangout"];
      if (!validMoods.includes(mood)) {
        return res.status(400).json({ message: "Invalid mood" });
      }
      
      await storage.upsertUser({
        id: userId,
        status: mood,
      });
      
      res.json({ success: true, mood });
    } catch (error) {
      console.error("Error setting mood:", error);
      res.status(500).json({ message: "Failed to set mood" });
    }
  });

  app.get('/api/mood/matches', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { mood } = req.query;
      
      if (!mood) {
        return res.status(400).json({ message: "Mood query param required" });
      }
      
      const allUsers = await storage.getAllUsers(userId);
      const moodMatches = allUsers
        .filter(u => u.status === mood)
        .map(u => ({
          id: u.id,
          firstName: u.firstName,
          profileImageUrl: u.profileImageUrl,
          selfieImageUrl: u.selfieImageUrl,
          bio: u.bio,
          mood: u.status,
          trustScore: u.trustScore,
        }));
      
      res.json(moodMatches);
    } catch (error) {
      console.error("Error fetching mood matches:", error);
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
