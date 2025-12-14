import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import LandingPage from "@/pages/landing";
import Onboarding from "@/pages/onboarding";
import AppPreview from "@/pages/app-preview";
import RadarMatch from "@/pages/radar-match";
import DarkStarDrift from "@/pages/drift";
import BootyVote from "@/pages/vote";
import Theater from "@/pages/theater";
import TheaterRoom from "@/pages/theater-room";
import PoolParty from "@/pages/pool-party";
import PrideCommunity from "@/pages/pride";
import DarkStarVerification from "@/pages/verification";
import VerificationComplete from "@/pages/verification-complete";
import SubscriptionPage from "@/pages/subscription";
import CheckoutSuccess from "@/pages/checkout-success";
import CheckoutCancel from "@/pages/checkout-cancel";
import LegalPages from "@/pages/legal";
import DemoHub from "@/pages/demo";
import NotFound from "@/pages/not-found";
import React from "react";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("[ASSAPP Error]", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
          <div className="bg-red-900/50 border border-red-500 rounded-lg p-6 max-w-md text-center">
            <h1 className="text-white text-2xl font-bold mb-4">Something went wrong</h1>
            <p className="text-red-200 mb-4">{this.state.error?.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Router() {
  const { isAuthenticated, isLoading, user, error } = useAuth();

  // Debug logging for auth state
  console.log("[ASSAPP Auth]", { isAuthenticated, isLoading, user: user ? "exists" : user, error: error?.message });

  // Show loading screen while auth is being checked
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="text-white font-display text-2xl mb-4">ASSAPP</div>
          <div className="text-gray-400 text-sm">Loading...</div>
        </div>
      </div>
    );
  }

  // Show error screen if auth check failed (not 401, but actual errors)
  if (error && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-6 max-w-md text-center">
          <h1 className="text-white text-xl font-bold mb-2">Connection Issue</h1>
          <p className="text-gray-300 mb-4">We're having trouble connecting. Please try again.</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-primary hover:bg-primary/80 text-white px-6 py-2 rounded font-medium"
            data-testid="button-retry-connection"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/demo" component={DemoHub} />
        <Route path="/demo/radar" component={RadarMatch} />
        <Route path="/demo/drift" component={DarkStarDrift} />
        <Route path="/demo/vote" component={BootyVote} />
        <Route path="/theater" component={Theater} />
        <Route path="/theater/:id" component={TheaterRoom} />
        <Route path="/pool-party" component={PoolParty} />
        <Route path="/pride" component={PrideCommunity} />
        <Route path="/verification" component={DarkStarVerification} />
        <Route path="/verification/complete" component={VerificationComplete} />
        <Route path="/legal" component={LegalPages} />
        <Route path="/:rest*">
          <Redirect to="/" />
        </Route>
      </Switch>
    );
  }

  // Check if profile is complete - age must be 21+ and location must be set
  const hasValidAge = typeof user?.age === 'number' && user.age >= 21;
  const hasLocation = typeof user?.latitude === 'number' && typeof user?.longitude === 'number';
  const profileIncomplete = !hasValidAge || !hasLocation;
  
  if (profileIncomplete) {
    return <Onboarding />;
  }

  // Fully authenticated with complete profile
  return (
    <Switch>
      <Route path="/" component={AppPreview} />
      <Route path="/app" component={AppPreview} />
      <Route path="/radar" component={RadarMatch} />
      <Route path="/drift" component={DarkStarDrift} />
      <Route path="/vote" component={BootyVote} />
      <Route path="/theater" component={Theater} />
      <Route path="/theater/:id" component={TheaterRoom} />
      <Route path="/pool-party" component={PoolParty} />
      <Route path="/pride" component={PrideCommunity} />
      <Route path="/verification" component={DarkStarVerification} />
      <Route path="/verification/complete" component={VerificationComplete} />
      <Route path="/subscription" component={SubscriptionPage} />
      <Route path="/checkout/success" component={CheckoutSuccess} />
      <Route path="/checkout/cancel" component={CheckoutCancel} />
      <Route path="/legal" component={LegalPages} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
