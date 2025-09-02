import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "./hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import CommunityAccess from "@/pages/community-access";
import Dashboard from "@/pages/dashboard";
import Tracking from "@/pages/tracking";
import Questions from "@/pages/questions";
import Meetings from "@/pages/meetings";
import Subgroup from "@/pages/subgroup";
import Reports from "@/pages/reports";
import Admin from "@/pages/admin";
import Profile from "@/pages/profile";
import MySubgroup from "./components/my-subgroup";
import CommunitySetup from "@/pages/community-setup";
import Apply from "@/pages/apply";

function Router() {
  return (
    <Switch>
      <ProtectedRoute path="/" component={Dashboard} />
      <ProtectedRoute path="/tracking" component={Tracking} />
      <ProtectedRoute path="/questions" component={Questions} />
      <ProtectedRoute path="/meetings" component={Meetings} />
      <ProtectedRoute path="/subgroup" component={Subgroup} />
      <ProtectedRoute path="/my-subgroup" component={MySubgroup} />
      <ProtectedRoute path="/reports" component={Reports} />
      <ProtectedRoute path="/admin" component={Admin} />
      <ProtectedRoute path="/profile" component={Profile} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/community-access" component={CommunityAccess} />
      <ProtectedRoute path="/community-setup" component={CommunitySetup} />
      <Route path="/apply" component={Apply} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
