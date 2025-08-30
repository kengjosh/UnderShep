import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import { Users } from "lucide-react";

export default function Subgroup() {
  const isMobile = useIsMobile();
  const { data: memberships } = useQuery({
    queryKey: ["/api/memberships"],
    queryFn: async () => {
      const response = await fetch("/api/memberships");
      if (!response.ok) throw new Error("Failed to fetch memberships");
      return response.json();
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <Header />
      <div className="flex">
        {/* Mobile Navigation */}
        {isMobile && <MobileNav />}
        
        {/* Desktop Sidebar */}
        {!isMobile && <Sidebar />}
        
        <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center">
                <Users className="w-8 h-8 mr-3 text-primary" />
                My Subgroup
              </h1>
              <p className="text-muted-foreground mt-1">Track progress and support each other</p>
            </div>
            <Badge variant="outline" className="text-sm px-4 py-2">
              <Users className="w-4 h-4 mr-2" />
              No subgroup assigned
            </Badge>
          </div>

          {/* Empty State */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Subgroup Management</CardTitle>
              <CardDescription>
                You will be assigned to a subgroup with other members for mutual accountability and support.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-8 text-center text-muted-foreground">
                <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">No subgroup assigned</p>
                <p className="text-sm">Once you're assigned to a subgroup, you'll see your fellow members and their progress here.</p>
              </div>
            </CardContent>
          </Card>
        </div>
        </main>
      </div>
    </div>
  );
}