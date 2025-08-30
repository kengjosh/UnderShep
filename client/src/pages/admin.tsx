import { useIsMobile } from "@/hooks/use-mobile";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Shield, Settings, BarChart3 } from "lucide-react";

export default function Admin() {
  const isMobile = useIsMobile();
  
  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile Navigation */}
      {isMobile && <MobileNav />}
      
      {/* Desktop Sidebar */}
      {!isMobile && <Sidebar />}
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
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
        <div className="flex-1 overflow-auto p-6">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="members">Members</TabsTrigger>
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

            <TabsContent value="members" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Community Members</CardTitle>
                  <Button>
                    <Users className="mr-2 h-4 w-4" />
                    Invite Member
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Member Management</h3>
                    <p className="text-muted-foreground mb-4">
                      View and manage all community members, assign roles, and track progress.
                    </p>
                    <Button>
                      View All Members
                    </Button>
                  </div>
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
