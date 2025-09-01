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
import { Badge } from "@/components/ui/badge";
import { Users, Plus, Mail, Shield, Church, Heart, Crown, Settings, Calendar, Star, Sparkles, LogOut, UserCheck, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import logoImage from "@assets/9461d274-5720-43b0-a513-05fc6adb112a_1756598006326.png";

export default function CommunityAccess() {
  const { user, logoutMutation } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [inviteCode, setInviteCode] = useState("");
  const [communityName, setCommunityName] = useState("");
  const [communityDescription, setCommunityDescription] = useState("");
  const [claimInfo, setClaimInfo] = useState<{ canClaim: boolean; importedUserId: string; importedUserEmail: string; importedUserName?: string } | null>(null);

  // Check if user already has community access
  const { data: memberships } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
  });

  // Note: Allow users with existing memberships to access this page to switch communities

  // Join community by invitation code
  const joinCommunityMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await apiRequest("POST", "/api/communities/join", { inviteCode: code });
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.claimInfo?.canClaim) {
        setClaimInfo(data.claimInfo);
        toast({
          title: "Account found!",
          description: "We found existing data for your name. You can claim it to get your history back.",
        });
      } else {
        toast({
          title: "Welcome to the community!",
          description: "You have successfully joined the community.",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
        setLocation("/");
      }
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
    onSuccess: (community) => {
      toast({
        title: "Community created!",
        description: "Let's set up your community with a quick walkthrough.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
      // Redirect to setup wizard instead of dashboard
      setLocation(`/community-setup?community=${community.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create community",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Claim user mutation
  const claimUserMutation = useMutation({
    mutationFn: async (importedUserId: string) => {
      const res = await apiRequest("POST", "/api/claim-user", { importedUserId });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Account claimed successfully!",
        description: "Your account data has been transferred. Welcome back!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
      setClaimInfo(null);
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to claim account",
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400/10 to-purple-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-400/10 to-pink-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-gradient-to-r from-indigo-400/10 to-blue-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>
      
      {/* Header */}
      <header className="relative border-b border-white/20 bg-white/10 backdrop-blur-lg">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            {/* Logo and Title - Left/Center */}
            <div className="flex-1 flex items-center justify-center space-x-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center border border-white/30 backdrop-blur-sm shadow-xl">
                  <img 
                    src={logoImage} 
                    alt="UnderShep Logo" 
                    className="w-12 h-12 object-contain filter drop-shadow-lg"
                  />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center animate-bounce">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              </div>
              <div className="text-center">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
                  UnderShep
                </h1>
                <p className="text-sm font-medium bg-gradient-to-r from-slate-600 to-slate-500 bg-clip-text text-transparent tracking-wide uppercase">
                  Faith Journey Platform
                </p>
              </div>
            </div>

            {/* Sign Out Button - Right */}
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-white/20 dark:hover:bg-slate-800/20 backdrop-blur-sm border border-white/20 shadow-lg"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                {logoutMutation.isPending ? "Signing Out..." : "Sign Out"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-6xl mx-auto px-4 py-16">
        {/* Your Communities Section */}
        {memberships && memberships.length > 0 && (
          <div className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-700 to-slate-600 bg-clip-text text-transparent mb-2">
                Your Communities
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Select a community to continue your faith journey
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {memberships.map((membership: any, index: number) => (
                <Card key={membership.id} className="group border-0 shadow-xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-lg hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all duration-300 hover:scale-105 hover:shadow-2xl relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <CardContent className="p-6 relative">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          index % 3 === 0 ? 'bg-gradient-to-br from-blue-500 to-blue-600' :
                          index % 3 === 1 ? 'bg-gradient-to-br from-purple-500 to-purple-600' :
                          'bg-gradient-to-br from-indigo-500 to-indigo-600'
                        } shadow-lg`}>
                          <Church className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">{membership.community?.name || 'Faith Community'}</h3>
                          <Badge variant="secondary" className="text-xs">
                            {membership.role === 'admin' && <Crown className="w-3 h-3 mr-1" />}
                            {membership.role || 'Member'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                      {membership.community?.description || 'Your spiritual accountability community'}
                    </p>
                    <Button 
                      onClick={() => setLocation('/')}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                      Continue Journey
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        <div className="text-center mb-16">
          <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 backdrop-blur-sm border border-white/30 shadow-xl mb-8 overflow-hidden">
            <img src={logoImage} alt="UnderShep Logo" className="w-16 h-16 object-cover rounded-full" />
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center animate-pulse">
              <Star className="w-4 h-4 text-white" />
            </div>
          </div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent mb-6">
            Welcome to UnderShep, {user?.displayName}!
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
            To begin your spiritual accountability journey, you need to join a community or create your own. 
            Communities are invitation-only to ensure meaningful connections and accountability.
          </p>
        </div>

        <Tabs defaultValue="join" className="w-full max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-2 bg-white/20 dark:bg-slate-800/20 backdrop-blur-lg border border-white/30 p-2 rounded-2xl shadow-xl">
            <TabsTrigger value="join" className="flex items-center space-x-2 rounded-xl data-[state=active]:bg-white/80 data-[state=active]:shadow-lg data-[state=active]:text-slate-800 transition-all duration-300">
              <Users className="w-5 h-5" />
              <span className="font-medium">Join Community</span>
            </TabsTrigger>
            <TabsTrigger value="create" className="flex items-center space-x-2 rounded-xl data-[state=active]:bg-white/80 data-[state=active]:shadow-lg data-[state=active]:text-slate-800 transition-all duration-300">
              <Plus className="w-5 h-5" />
              <span className="font-medium">Create Community</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="join" className="space-y-8 mt-8">
            <Card className="group border-0 shadow-2xl bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl hover:bg-white/60 dark:hover:bg-slate-800/60 transition-all duration-500 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="text-center relative z-10 pb-8">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Mail className="w-8 h-8 text-white" />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
                  Join with Invitation Code
                </CardTitle>
                <p className="text-slate-600 dark:text-slate-400 text-lg">
                  Enter the invitation code you received from your community leader
                </p>
              </CardHeader>
              <CardContent className="relative z-10">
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

        {/* Claim Account Modal/Dialog */}
        {claimInfo && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md border-0 shadow-2xl bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl">
              <CardHeader className="text-center pb-4">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg">
                    <UserCheck className="w-8 h-8 text-white" />
                  </div>
                </div>
                <CardTitle className="text-xl font-bold text-slate-800 dark:text-slate-200">
                  Account Found!
                </CardTitle>
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  We found existing account data that matches <strong>{user?.displayName}</strong>
                  {claimInfo?.importedUserName && claimInfo.importedUserName !== user?.displayName && (
                    <span className="block text-xs mt-1 text-slate-500">
                      Previously saved as: <strong>{claimInfo.importedUserName}</strong>
                    </span>
                  )}
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-green-500/10 border border-green-400/20 rounded-xl p-4">
                  <h4 className="font-medium text-green-800 dark:text-green-200 mb-2 flex items-center">
                    <UserCheck className="w-4 h-4 mr-2" />
                    Claim Your Data
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    This will transfer all your previous accountability data, daily logs, 
                    questions, and meeting history to your current account.
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                    Imported from: {claimInfo.importedUserEmail}
                  </p>
                </div>

                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setClaimInfo(null);
                      toast({
                        title: "Welcome to the community!",
                        description: "You have successfully joined the community.",
                      });
                      queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
                      setLocation("/");
                    }}
                    className="flex-1"
                    data-testid="button-skip-claim"
                  >
                    Skip for Now
                  </Button>
                  <Button
                    onClick={() => claimUserMutation.mutate(claimInfo.importedUserId)}
                    disabled={claimUserMutation.isPending}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white border-0"
                    data-testid="button-claim-account"
                  >
                    {claimUserMutation.isPending ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Claiming...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        Claim Data
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </div>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}