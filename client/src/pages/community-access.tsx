import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Plus, Mail, Shield, Church, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/ChatGPT Image Aug 29, 2025, 05_32_25 PM_1756503200272.png";

export default function CommunityAccess() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [inviteCode, setInviteCode] = useState("");
  const [communityName, setCommunityName] = useState("");
  const [communityDescription, setCommunityDescription] = useState("");

  // Check if user already has community access
  const { data: memberships } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
  });

  // If user already has community access, redirect to dashboard
  if (memberships && memberships.length > 0) {
    setLocation("/");
    return null;
  }

  // Join community by invitation code
  const joinCommunityMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await apiRequest("POST", "/api/communities/join", { inviteCode: code });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Welcome to the community!",
        description: "You have successfully joined the community.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Invalid invitation code",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Create new community
  const createCommunityMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      const res = await apiRequest("POST", "/api/communities", data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Community created!",
        description: "Your community has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create community",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleJoinCommunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) {
      toast({
        title: "Invitation code required",
        description: "Please enter a valid invitation code.",
        variant: "destructive",
      });
      return;
    }
    joinCommunityMutation.mutate(inviteCode.trim());
  };

  const handleCreateCommunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!communityName.trim()) {
      toast({
        title: "Community name required",
        description: "Please enter a name for your community.",
        variant: "destructive",
      });
      return;
    }
    createCommunityMutation.mutate({
      name: communityName.trim(),
      description: communityDescription.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center space-x-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
              <img 
                src={logoImage} 
                alt="WAYMARK Logo" 
                className="w-10 h-10 object-contain"
              />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                WAYMARK
              </h1>
              <p className="text-sm text-muted-foreground font-medium">
                Faith Journey Platform
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Church className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Welcome to WAYMARK, {user?.displayName}!
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            To begin your spiritual accountability journey, you need to join a community or create your own. 
            Communities are invitation-only to ensure meaningful connections and accountability.
          </p>
        </div>

        <Tabs defaultValue="join" className="w-full max-w-2xl mx-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="join" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>Join Community</span>
            </TabsTrigger>
            <TabsTrigger value="create" className="flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Create Community</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="join" className="space-y-6">
            <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
              <CardHeader className="text-center">
                <CardTitle className="text-xl flex items-center justify-center space-x-2">
                  <Mail className="w-5 h-5 text-primary" />
                  <span>Join with Invitation Code</span>
                </CardTitle>
                <p className="text-muted-foreground">
                  Enter the invitation code you received from your community leader
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleJoinCommunity} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="invite-code">Invitation Code</Label>
                    <Input
                      id="invite-code"
                      type="text"
                      placeholder="Enter your invitation code..."
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      className="text-center text-lg tracking-wider font-mono"
                      data-testid="input-invite-code"
                    />
                    <p className="text-xs text-muted-foreground text-center">
                      Usually 6-8 characters (e.g., ABC123XY)
                    </p>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={joinCommunityMutation.isPending}
                    data-testid="button-join-community"
                  >
                    {joinCommunityMutation.isPending ? "Joining..." : "Join Community"}
                  </Button>
                </form>

                <div className="mt-8 p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-medium mb-2 flex items-center">
                    <Heart className="w-4 h-4 mr-2 text-primary" />
                    Need an invitation code?
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Contact your pastor, community leader, or a current member to receive an invitation code. 
                    This ensures you join the right faith community for your spiritual journey.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <Card className="border-0 shadow-xl bg-card/80 backdrop-blur-sm">
              <CardHeader className="text-center">
                <CardTitle className="text-xl flex items-center justify-center space-x-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <span>Create New Community</span>
                </CardTitle>
                <p className="text-muted-foreground">
                  Start your own accountability community for your church or group
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateCommunity} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="community-name">Community Name</Label>
                    <Input
                      id="community-name"
                      type="text"
                      placeholder="e.g., First Baptist Church, Youth Group..."
                      value={communityName}
                      onChange={(e) => setCommunityName(e.target.value)}
                      data-testid="input-community-name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="community-description">Description (Optional)</Label>
                    <Textarea
                      id="community-description"
                      placeholder="Brief description of your community's purpose and goals..."
                      value={communityDescription}
                      onChange={(e) => setCommunityDescription(e.target.value)}
                      rows={3}
                      data-testid="textarea-community-description"
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    size="lg"
                    disabled={createCommunityMutation.isPending}
                    data-testid="button-create-community"
                  >
                    {createCommunityMutation.isPending ? "Creating..." : "Create Community"}
                  </Button>
                </form>

                <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-medium mb-2 text-blue-800 dark:text-blue-200">
                    Creating a Community
                  </h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                    <li>• You'll become the Community Moderator with full admin rights</li>
                    <li>• You can invite members and assign roles</li>
                    <li>• Customize spiritual disciplines and guidance content</li>
                    <li>• Generate invitation codes for new members</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Help Section */}
        <div className="mt-12 text-center">
          <Card className="border-0 bg-muted/30">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-2">Need Help?</h3>
              <p className="text-sm text-muted-foreground">
                If you're having trouble joining or creating a community, please contact support 
                or reach out to your church leadership for assistance.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}