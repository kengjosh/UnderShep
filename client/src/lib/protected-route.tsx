import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  const { user, isLoading } = useAuth();
  
  // Check user's community memberships
  const { data: memberships, isLoading: membershipsLoading } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
    enabled: !!user, // Only run if user is authenticated
  });

  if (isLoading || membershipsLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-border" />
        </div>
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  // If user has no community memberships, redirect to community access page
  if (user && (!memberships || memberships.length === 0)) {
    return (
      <Route path={path}>
        <Redirect to="/community-access" />
      </Route>
    );
  }

  return <Route path={path}><Component /></Route>
}
