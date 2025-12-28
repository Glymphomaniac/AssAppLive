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
import Pride from "@/pages/pride";
import Games from "@/pages/games";
import Verification from "@/pages/verification";
import TierSelection from "@/pages/tier-selection";
import Subscribe from "@/pages/subscribe";
import EliteApply from "@/pages/elite-apply";
import Profile from "@/pages/profile";
import MoodMatch from "@/pages/mood-match";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white font-display text-2xl">ASSAPP</div>
      </div>
    );
  }

  // Not authenticated - show landing page
  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={LandingPage} />
        <Route path="/:rest*">
          <Redirect to="/" />
        </Route>
      </Switch>
    );
  }

  // Authenticated but profile incomplete - show onboarding
  if (!user?.age || user?.latitude == null || user?.longitude == null) {
    return (
      <Switch>
        <Route path="/onboarding" component={Onboarding} />
        <Route path="/:rest*">
          <Redirect to="/onboarding" />
        </Route>
      </Switch>
    );
  }

  // Fully authenticated with complete profile
  return (
    <Switch>
      <Route path="/" component={RadarMatch} />
      <Route path="/app" component={AppPreview} />
      <Route path="/radar" component={RadarMatch} />
      <Route path="/drift" component={DarkStarDrift} />
      <Route path="/vote" component={BootyVote} />
      <Route path="/theater" component={Theater} />
      <Route path="/pride" component={Pride} />
      <Route path="/games" component={Games} />
      <Route path="/verification" component={Verification} />
      <Route path="/tiers" component={TierSelection} />
      <Route path="/subscribe/:tierId" component={Subscribe} />
      <Route path="/elite-apply" component={EliteApply} />
      <Route path="/profile" component={Profile} />
      <Route path="/mood" component={MoodMatch} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
