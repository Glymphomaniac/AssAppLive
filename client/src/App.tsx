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

  console.log("[Router] Auth state:", { isAuthenticated, isLoading, user: user ? "exists" : "null", error });

  if (isLoading && user === undefined && error === undefined) {
    console.log("[Router] Showing loading state");
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white font-display text-2xl">ASSAPP</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log("[Router] Not authenticated, showing landing/demo routes");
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
        <Route path="/legal" component={LegalPages} />
        <Route path="/:rest*">
          <Redirect to="/" />
        </Route>
      </Switch>
    );
  }

  const profileIncomplete = !user?.age || user?.latitude === null || user?.latitude === undefined || user?.longitude === null || user?.longitude === undefined;
  console.log("[Router] Profile check:", { age: user?.age, lat: user?.latitude, lng: user?.longitude, incomplete: profileIncomplete });
  
  if (profileIncomplete) {
    console.log("[Router] Profile incomplete, showing Onboarding directly");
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
