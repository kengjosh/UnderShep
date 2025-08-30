import { useState } from "react";
import Header from "@/components/header";
import MemberManagement from "@/components/member-management";
import ImportWizard from "@/components/import-wizard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Users, Shield, Settings, BarChart3, Edit, Save, Upload } from "lucide-react";

export default function Admin() {
  const [isEditingCommunity, setIsEditingCommunity] = useState(false);
  const [communityName, setCommunityName] = useState("");
  const [communityDescription, setCommunityDescription] = useState("");
  const { toast } = useToast();

  // Get current community info
  const { data: community } = useQuery<any>({
    queryKey: ["/api/communities/info"],
  });

  // Update community mutation
  const updateCommunityMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      const res = await apiRequest("PUT", "/api/communities/default", data);
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate all relevant queries
      queryClient.invalidateQueries({ queryKey: ["/api/communities/info"] });
      queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
      setIsEditingCommunity(false);
      toast({
        title: "Community Updated",
        description: "Community settings have been successfully updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleEditCommunity = () => {
    setCommunityName(community?.name || "Default Community");
    setCommunityDescription(community?.description || "");
    setIsEditingCommunity(true);
  };

  const handleSaveCommunity = () => {
    if (!communityName.trim()) {
      toast({
        title: "Name Required",
        description: "Community name cannot be empty.",
        variant: "destructive",
      });
      return;
    }
    updateCommunityMutation.mutate({
      name: communityName.trim(),
      description: communityDescription.trim(),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Administration</h2>
              <p className="text-muted-foreground">
                Manage your community, members, and settings
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">Community Moderator</Badge>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="community">Community Settings</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
              <TabsTrigger value="import">Data Import</TabsTrigger>
              <TabsTrigger value="subgroups">Subgroups</TabsTrigger>
              <TabsTrigger value="guidance">Guidance Panel</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Users className="h-8 w-8 text-primary" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Total Members</p>
                        <p className="text-2xl font-bold">24</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Shield className="h-8 w-8 text-primary" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Active Commanders</p>
                        <p className="text-2xl font-bold">4</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <BarChart3 className="h-8 w-8 text-primary" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Avg. Completion</p>
                        <p className="text-2xl font-bold">78%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Settings className="h-8 w-8 text-primary" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Open Questions</p>
                        <p className="text-2xl font-bold">12</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      {
                        action: "New member joined",
                        user: "Sarah Johnson",
                        time: "2 hours ago",
                        type: "join"
                      },
                      {
                        action: "Question answered",
                        user: "Commander Mike",
                        time: "4 hours ago",
                        type: "question"
                      },
                      {
                        action: "Meeting completed",
                        user: "David Wilson & Commander Mike",
                        time: "1 day ago",
                        type: "meeting"
                      }
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-2 h-2 rounded-full ${
                            activity.type === 'join' ? 'bg-green-500' :
                            activity.type === 'question' ? 'bg-blue-500' :
                            'bg-purple-500'
                          }`}></div>
                          <div>
                            <p className="font-medium">{activity.action}</p>
                            <p className="text-sm text-muted-foreground">{activity.user}</p>
                          </div>
                        </div>
                        <span className="text-sm text-muted-foreground">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="community" className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Community Settings</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Manage your community name, description, and basic settings
                    </p>
                  </div>
                  <Button onClick={handleEditCommunity} data-testid="button-edit-community">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Community
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium">Community Name</Label>
                        <p className="text-lg font-semibold" data-testid="text-community-name">
                          {community?.name || "Default Community"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Description</Label>
                        <p className="text-muted-foreground" data-testid="text-community-description">
                          {community?.description || "A faith-based accountability community for spiritual growth and discipline tracking."}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Community ID</Label>
                        <p className="text-sm text-muted-foreground font-mono">
                          {community?.id || "default"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium">Created</Label>
                        <p className="text-muted-foreground">
                          {community?.createdAt ? new Date(community.createdAt).toLocaleDateString() : "Unknown"}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Total Members</Label>
                        <p className="text-lg font-semibold">24</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Active Commanders</Label>
                        <p className="text-lg font-semibold">4</p>
                      </div>
                    </div>
                  </div>

                  {/* Community Guidelines */}
                  <div className="pt-6 border-t">
                    <h4 className="font-medium mb-3">Community Guidelines</h4>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      <p>• Maintain respectful and encouraging communication</p>
                      <p>• Complete daily spiritual disciplines consistently</p>
                      <p>• Participate actively in community accountability</p>
                      <p>• Support fellow members in their faith journey</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Edit Community Dialog */}
              <Dialog open={isEditingCommunity} onOpenChange={setIsEditingCommunity}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Community Settings</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="community-name">Community Name</Label>
                      <Input
                        id="community-name"
                        value={communityName}
                        onChange={(e) => setCommunityName(e.target.value)}
                        placeholder="Enter community name"
                        data-testid="input-community-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="community-description">Description</Label>
                      <Textarea
                        id="community-description"
                        value={communityDescription}
                        onChange={(e) => setCommunityDescription(e.target.value)}
                        placeholder="Enter community description"
                        rows={3}
                        data-testid="input-community-description"
                      />
                    </div>
                    <div className="flex justify-end space-x-2 pt-4">
                      <Button 
                        variant="outline" 
                        onClick={() => setIsEditingCommunity(false)}
                        data-testid="button-cancel-edit"
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleSaveCommunity}
                        disabled={updateCommunityMutation.isPending}
                        data-testid="button-save-community"
                      >
                        <Save className="mr-2 h-4 w-4" />
                        {updateCommunityMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </TabsContent>

            <TabsContent value="members" className="space-y-4">
              <MemberManagement />
            </TabsContent>

            <TabsContent value="import" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Upload className="mr-3 h-6 w-6 text-primary" />
                    CSV Data Import from Google Sheets
                  </CardTitle>
                  <p className="text-muted-foreground">
                    Import historical accountability data from your Google Sheets to preserve member progress and maintain continuity.
                  </p>
                </CardHeader>
                <CardContent>
                  <ImportWizard />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="subgroups" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Subgroup Management</CardTitle>
                  <Button>
                    <Shield className="mr-2 h-4 w-4" />
                    Create Subgroup
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Subgroup Organization</h3>
                    <p className="text-muted-foreground mb-4">
                      Create and manage subgroups, assign commanders, and organize your community.
                    </p>
                    <Button>
                      Manage Subgroups
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="guidance" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Guidance Panel Editor</CardTitle>
                  <Button>
                    <Settings className="mr-2 h-4 w-4" />
                    Edit Content
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Configure Guidance</h3>
                    <p className="text-muted-foreground mb-4">
                      Customize the spiritual discipline guidelines shown to all community members.
                    </p>
                    <Button>
                      Open Editor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reports" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Community Reports</CardTitle>
                  <Button>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Generate Report
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Analytics & Insights</h3>
                    <p className="text-muted-foreground mb-4">
                      View community progress reports, completion rates, and engagement metrics.
                    </p>
                    <Button>
                      View Reports
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
