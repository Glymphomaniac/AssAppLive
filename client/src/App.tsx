import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LandingPage from "@/pages/landing";
import AppPreview from "@/pages/app-preview";
import RadarMatch from "@/pages/radar-match";
import DarkStarDrift from "@/pages/drift";
import BootyVote from "@/pages/vote";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/app" component={AppPreview} />
      <Route path="/radar" component={RadarMatch} />
      <Route path="/drift" component={DarkStarDrift} />
      <Route path="/vote" component={BootyVote} />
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
