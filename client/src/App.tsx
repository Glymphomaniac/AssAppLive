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

function Router() {
  const { isAuthenticated, isLoading, user, error } = useAuth();

  // Show loading state only on initial check
  if (isLoading && user === undefined && error === undefined) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white font-display text-2xl">ASSAPP</div>
      </div>
    );
  }

  // Not authenticated - show landing page and demo routes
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
        <Route path="/legal" component={LegalPages} />
        <Route path="/:rest*">
          <Redirect to="/" />
        </Route>
      </Switch>
    );
  }

  // Authenticated but profile incomplete - show onboarding
  const profileIncomplete = !user?.age || user?.latitude === null || user?.latitude === undefined || user?.longitude === null || user?.longitude === undefined;
  if (profileIncomplete) {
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
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
