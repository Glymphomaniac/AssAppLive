import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Camera, Mail, Calendar, Users, Shield, ChevronLeft, 
  Check, X, Loader2, Send, Copy, Clock
} from "lucide-react";
import { TrustScoreRing, VerificationBadges } from "@/components/trust-badge";
import { SelfieCapture } from "@/components/selfie-capture";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function VerificationPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showSelfieCapture, setShowSelfieCapture] = useState(false);
  const [workEmail, setWorkEmail] = useState("");

  const { data: trustInfo, isLoading } = useQuery({
    queryKey: ["/api/trust"],
    queryFn: async () => {
      const res = await fetch("/api/trust", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch trust info");
      return res.json();
    },
  });

  const { data: inviteInfo } = useQuery({
    queryKey: ["/api/invites"],
    queryFn: async () => {
      const res = await fetch("/api/invites", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch invites");
      return res.json();
    },
  });

  const verifyPhoto = useMutation({
    mutationFn: async (selfieImageUrl: string) => {
      const res = await fetch("/api/verify/photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ selfieImageUrl }),
      });
      if (!res.ok) throw new Error("Failed to verify photo");
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/trust"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Photo Verified!",
        description: `Trust score updated to ${data.trustScore}`,
      });
      setShowSelfieCapture(false);
    },
  });

  const verifyWorkEmail = useMutation({
    mutationFn: async (email: string) => {
      const res = await fetch("/api/verify/work-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to verify email");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/trust"] });
      toast({
        title: "Work Email Verified!",
        description: `Domain ${data.domain} verified`,
      });
      setWorkEmail("");
    },
    onError: (err: Error) => {
      toast({
        title: "Verification Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const generateInvite = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to generate invite");
      }
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/invites"] });
      toast({
        title: "Invite Created!",
        description: `Code: ${data.code}`,
      });
    },
    onError: (err: Error) => {
      toast({
        title: "Failed",
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const copyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Copied!",
      description: "Invite code copied to clipboard",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const proofs = trustInfo?.proofs || {};
  const trustScore = trustInfo?.trustScore || 0;
  const trustTier = trustInfo?.trustTier || "basic";

  return (
    <div className="min-h-screen bg-black text-white p-4">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/app">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </Link>
          <h1 className="text-2xl font-display font-bold">Trust & Verification</h1>
        </div>

        <Card className="bg-card/80 backdrop-blur-xl border-white/10">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center">
              <TrustScoreRing score={trustScore} size={140} />
              <p className={`mt-4 text-lg font-bold ${
                trustTier === "gold" ? "text-yellow-400" :
                trustTier === "verified" ? "text-cyan-400" :
                "text-gray-400"
              }`}>
                {trustTier === "gold" ? "Gold Status" :
                 trustTier === "verified" ? "Verified Member" :
                 "New Member"}
              </p>
              <div className="mt-4">
                <VerificationBadges proofs={proofs} size="md" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-green-400" />
              Photo Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            {proofs.photoVerified ? (
              <div className="flex items-center gap-2 text-green-400">
                <Check className="w-5 h-5" />
                <span>Verified</span>
              </div>
            ) : showSelfieCapture ? (
              <SelfieCapture
                onCapture={(img) => verifyPhoto.mutate(img)}
                onSkip={() => setShowSelfieCapture(false)}
                isSubmitting={verifyPhoto.isPending}
              />
            ) : (
              <Button
                onClick={() => setShowSelfieCapture(true)}
                className="w-full"
                data-testid="button-start-photo-verify"
              >
                <Camera className="w-4 h-4 mr-2" />
                Verify with Selfie (+15 pts)
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-purple-400" />
              Work Email
            </CardTitle>
          </CardHeader>
          <CardContent>
            {proofs.workEmailVerified ? (
              <div className="flex items-center gap-2 text-purple-400">
                <Check className="w-5 h-5" />
                <span>Verified</span>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-gray-400">
                  Verify your work or education email for extra trust points.
                </p>
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="you@company.com"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    className="bg-black/50 border-white/10"
                    data-testid="input-work-email"
                  />
                  <Button
                    onClick={() => verifyWorkEmail.mutate(workEmail)}
                    disabled={!workEmail || verifyWorkEmail.isPending}
                    data-testid="button-verify-email"
                  >
                    {verifyWorkEmail.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              Peer Attestations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-400">
              {proofs.peerAttestations || 0}
            </p>
            <p className="text-sm text-gray-400 mt-1">
              {proofs.peerAttestations 
                ? "People have vouched for you"
                : "Ask friends to vouch for you"}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-xl border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              Invite Codes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Invites Remaining</span>
              <span className="font-bold text-primary">{inviteInfo?.remaining || 0}/3</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Invite Trust Score</span>
              <span className="font-bold">{inviteInfo?.inviteTrustScore || 100}</span>
            </div>
            
            <Button
              onClick={() => generateInvite.mutate()}
              disabled={!inviteInfo?.remaining || generateInvite.isPending}
              className="w-full"
              data-testid="button-generate-invite"
            >
              {generateInvite.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Generate Invite Code
            </Button>

            {inviteInfo?.codes?.length > 0 && (
              <div className="space-y-2 mt-4">
                <p className="text-sm text-gray-400">Your invite codes:</p>
                {inviteInfo.codes.slice(0, 5).map((code: any) => (
                  <div
                    key={code.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      code.usedById
                        ? "bg-green-500/10 border-green-500/30"
                        : new Date(code.expiresAt) < new Date()
                        ? "bg-red-500/10 border-red-500/30"
                        : "bg-black/50 border-white/10"
                    }`}
                  >
                    <div>
                      <span className="font-mono font-bold">{code.code}</span>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        {code.usedById ? (
                          <span className="text-green-400">Used</span>
                        ) : new Date(code.expiresAt) < new Date() ? (
                          <span className="text-red-400">Expired</span>
                        ) : (
                          <span>Expires {new Date(code.expiresAt).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                    {!code.usedById && new Date(code.expiresAt) >= new Date() && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => copyInviteCode(code.code)}
                        data-testid={`button-copy-invite-${code.id}`}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
