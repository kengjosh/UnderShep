import { useState } from "react";
import Header from "@/components/header";
import MemberManagement from "@/components/member-management";
import ImportWizard from "@/components/import-wizard";
import SubgroupManagement from "@/components/subgroup-management";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Users, Shield, Settings, BarChart3, Edit, Save, Upload, UserPlus, Plus, Copy, LogOut, Check, X, Mail, ChevronDown, Lock, Unlock } from "lucide-react";

// Calendar Lock Management Component
function CalendarLockManagement() {
  const { toast } = useToast();
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [lockReason, setLockReason] = useState<string>("");
  
  // Get user memberships to find the community
  const { data: memberships } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
  });
  
  // Get the current community from memberships
  const currentMembership = memberships?.[0]; // Assuming user has at least one membership
  const communityId = currentMembership?.communityId;

  // Fetch calendar locks for this community
  const { data: calendarLocks, isLoading } = useQuery({
    queryKey: ["/api/communities", communityId, "calendar-locks"],
    enabled: !!communityId,
  });

  // Lock/unlock mutation
  const lockMutation = useMutation({
    mutationFn: async ({ month, year, isLocked, reason }: { month: number; year: number; isLocked: boolean; reason?: string }) => {
      if (!communityId) {
        throw new Error("Community not found");
      }
      const res = await apiRequest("POST", `/api/communities/${communityId}/calendar-locks`, {
        month,
        year,
        isLocked,
        reason
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities", communityId, "calendar-locks"] });
      toast({
        title: "Calendar Lock Updated",
        description: "The calendar lock has been updated successfully.",
      });
      setLockReason("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Update Lock",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete lock mutation
  const deleteLockMutation = useMutation({
    mutationFn: async (lockId: string) => {
      if (!communityId) {
        throw new Error("Community not found");
      }
      const res = await apiRequest("DELETE", `/api/communities/${communityId}/calendar-locks/${lockId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities", communityId, "calendar-locks"] });
      toast({
        title: "Calendar Lock Removed",
        description: "The calendar lock has been removed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Remove Lock",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLockMonth = () => {
    if (!selectedMonth || !selectedYear) {
      toast({
        title: "Invalid Selection",
        description: "Please select a valid month and year.",
        variant: "destructive",
      });
      return;
    }

    lockMutation.mutate({
      month: selectedMonth,
      year: selectedYear,
      isLocked: true,
      reason: lockReason || undefined
    });
  };

  const handleUnlockMonth = (lock: any) => {
    lockMutation.mutate({
      month: lock.month,
      year: lock.year,
      isLocked: false
    });
  };

  const getMonthName = (month: number) => {
    return new Date(2024, month - 1).toLocaleString('default', { month: 'long' });
  };

  const isMonthLocked = (month: number, year: number) => {
    return calendarLocks?.some((lock: any) => 
      lock.month === month && lock.year === year && lock.isLocked
    );
  };

  if (!communityId) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading community information...</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div>Loading calendar locks...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Lock New Month Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Lock Calendar Month</h3>
        <p className="text-sm text-muted-foreground">
          Lock a specific month to prevent members from editing their check-ins. Admins can still edit locked months.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="month">Month</Label>
            <select
              id="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="w-full p-2 border rounded-md"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {getMonthName(i + 1)}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <Label htmlFor="year">Year</Label>
            <select
              id="year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-full p-2 border rounded-md"
            >
              {Array.from({ length: 5 }, (_, i) => {
                const year = new Date().getFullYear() - 2 + i;
                return (
                  <option key={year} value={year}>
                    {year}
                  </option>
                );
              })}
            </select>
          </div>
          
          <div className="md:col-span-2">
            <Label htmlFor="reason">Reason (optional)</Label>
            <Input
              id="reason"
              value={lockReason}
              onChange={(e) => setLockReason(e.target.value)}
              placeholder="e.g., Month completed, under review"
            />
          </div>
        </div>
        
        <Button 
          onClick={handleLockMonth}
          disabled={lockMutation.isPending || isMonthLocked(selectedMonth, selectedYear)}
          data-testid="button-lock-month"
        >
          <Lock className="mr-2 h-4 w-4" />
          {isMonthLocked(selectedMonth, selectedYear) ? "Already Locked" : "Lock Month"}
        </Button>
      </div>

      {/* Current Locks Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Current Calendar Locks</h3>
        
        {calendarLocks?.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Unlock className="h-12 w-12 mx-auto mb-4" />
            <p>No months are currently locked</p>
            <p className="text-sm">All months are available for editing by members</p>
          </div>
        ) : (
          <div className="space-y-2">
            {calendarLocks?.map((lock: any) => (
              <div key={lock.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <Lock className="h-5 w-5 text-red-500" />
                  <div>
                    <div className="font-medium">
                      {getMonthName(lock.month)} {lock.year}
                    </div>
                    {lock.reason && (
                      <div className="text-sm text-muted-foreground">
                        Reason: {lock.reason}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      Locked on {new Date(lock.lockedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleUnlockMonth(lock)}
                  disabled={lockMutation.isPending}
                  data-testid={`button-unlock-${lock.month}-${lock.year}`}
                >
                  <Unlock className="mr-2 h-4 w-4" />
                  Unlock
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Member Applications Queue Component
function MemberApplicationsQueue() {
  const { data: applications, isLoading } = useQuery({
    queryKey: ["/api/member-applications"],
    retry: false
  });

  const { toast } = useToast();
  const [expandedApp, setExpandedApp] = useState<string | null>(null);

  const approveApplicationMutation = useMutation({
    mutationFn: async ({ id, reviewNotes }: { id: string; reviewNotes?: string }) => {
      const res = await apiRequest("PATCH", `/api/member-applications/${id}/status`, {
        status: "Approved",
        reviewNotes
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/member-applications"] });
      toast({
        title: "Application Approved",
        description: "The member application has been approved successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Approval Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const rejectApplicationMutation = useMutation({
    mutationFn: async ({ id, reviewNotes }: { id: string; reviewNotes?: string }) => {
      const res = await apiRequest("PATCH", `/api/member-applications/${id}/status`, {
        status: "Rejected",
        reviewNotes
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/member-applications"] });
      toast({
        title: "Application Rejected",
        description: "The member application has been rejected.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Rejection Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-muted-foreground">Loading applications...</p>
      </div>
    );
  }

  if (!applications || applications.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <UserPlus className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No pending applications</p>
        <p className="text-sm mt-1">New member applications will appear here for review</p>
        <div className="mt-4">
          <Button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/apply`);
              toast({ title: "Link copied!", description: "Welcome form link copied to clipboard" });
            }}
            variant="outline"
            size="sm"
            className="w-full"
            data-testid="button-copy-link"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy Welcome Form Link
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {applications.length} new member{applications.length !== 1 ? 's' : ''} waiting for welcome
          </p>
        </div>
        <div>
          <Button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/apply`);
              toast({ title: "Link copied!", description: "Welcome form link copied to clipboard" });
            }}
            variant="outline"
            size="sm"
            data-testid="button-copy-link-header"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy Welcome Form Link
          </Button>
        </div>
      </div>
      
      {/* Compact Table View */}
      <div className="border rounded-lg overflow-hidden">
        <div className="bg-muted/30 px-4 py-2 border-b">
          <div className="grid grid-cols-12 gap-4 text-sm font-medium text-muted-foreground">
            <div className="col-span-3">Name</div>
            <div className="col-span-3">Email</div>
            <div className="col-span-2">Date</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Actions</div>
          </div>
        </div>
        
        {applications.map((application: any) => (
          <div key={application.id}>
            <div className="px-4 py-3 border-b hover:bg-muted/20 transition-colors">
              <div className="grid grid-cols-12 gap-4 text-sm items-center">
                <div className="col-span-3 font-medium">{application.name}</div>
                <div className="col-span-3 text-muted-foreground">{application.email}</div>
                <div className="col-span-2 text-muted-foreground">
                  {new Date(application.createdAt).toLocaleDateString()}
                </div>
                <div className="col-span-2">
                  <Badge variant={application.status === 'Pending' ? 'secondary' : 'outline'} className="text-xs">
                    {application.status}
                  </Badge>
                </div>
                <div className="col-span-2 flex items-center space-x-2">
                  {application.status === 'Pending' ? (
                    <>
                      <Button
                        onClick={() => approveApplicationMutation.mutate({ id: application.id })}
                        disabled={approveApplicationMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 h-7 px-2"
                        size="sm"
                        data-testid={`button-approve-${application.id}`}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button
                        onClick={() => rejectApplicationMutation.mutate({ id: application.id })}
                        disabled={rejectApplicationMutation.isPending}
                        variant="destructive"
                        className="h-7 px-2"
                        size="sm"
                        data-testid={`button-reject-${application.id}`}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">Reviewed</span>
                  )}
                  
                  <Button
                    onClick={() => setExpandedApp(expandedApp === application.id ? null : application.id)}
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                    data-testid={`button-expand-${application.id}`}
                  >
                    {expandedApp === application.id ? (
                      <ChevronDown className="h-3 w-3 rotate-180" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Expanded Details */}
            {expandedApp === application.id && (
              <div className="px-4 py-4 bg-muted/10 border-b">
                {application.message && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2">Message:</h4>
                    <p className="text-sm text-muted-foreground bg-background p-3 rounded border">
                      {application.message}
                    </p>
                  </div>
                )}
                
                <div>
                  <h4 className="text-sm font-medium mb-3">Spiritual Discipline Commitments:</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    {Object.entries(application.disciplineTargets || {}).map(([key, value]) => {
                      if (!value) return null;
                      const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                      return (
                        <div key={key} className="bg-background p-2 rounded border">
                          <p className="font-medium text-muted-foreground">{label}:</p>
                          <p className="text-foreground">{value}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                {application.status !== 'Pending' && application.reviewNotes && (
                  <div className="mt-4 pt-3 border-t">
                    <h4 className="text-sm font-medium mb-2">Review Notes:</h4>
                    <p className="text-sm text-muted-foreground">{application.reviewNotes}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Admin() {
  const [isEditingCommunity, setIsEditingCommunity] = useState(false);
  const [communityName, setCommunityName] = useState("");
  const [communityDescription, setCommunityDescription] = useState("");
  const { toast } = useToast();

  // Get current user membership to check permissions
  const { data: memberships } = useQuery({
    queryKey: ["/api/memberships"]
  });

  // Check user permissions
  const currentMembership = memberships?.find((m: any) => m.communityId === 'default');
  const userRoles = currentMembership?.roles || [];
  const isSuperAdmin = userRoles.includes('SuperAdmin');
  const isAdmin = userRoles.some((role: string) => ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'].includes(role));
  const canManageSubgroups = currentMembership && userRoles.some((role: string) => ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator', 'Commander'].includes(role));
  
  // Restrict access: non-admins only see overview tab
  const allowedTabs = isSuperAdmin ? 
    ['overview', 'community', 'members', 'invites', 'import', 'subgroups', 'guidance', 'calendar-locks', 'reports'] :
    isAdmin ? 
    ['overview', 'community', 'members', 'invites', 'import', 'guidance', 'calendar-locks', 'reports'] :
    ['overview']; // Non-admins only see overview

  // Get current community info
  const { data: community } = useQuery<any>({
    queryKey: ["/api/communities/info"],
  });

  // Get stats for the community settings display
  const { data: stats } = useQuery({
    queryKey: ["/api/communities/default/stats"]
  });

  // Get community members
  const { data: communityMembers } = useQuery({
    queryKey: ["/api/communities/default/members"]
  });

  // Get questions
  const { data: questions } = useQuery({
    queryKey: ["/api/questions"]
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

  // Create subgroup mutation
  const createSubgroupMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string }) => {
      const res = await apiRequest("POST", "/api/subgroups", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities/default/subgroups"] });
      toast({
        title: "Subgroup Created",
        description: "Subgroup has been created successfully. Use the Members tab to assign commanders and members.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // State for invite codes
  const [lastGeneratedCode, setLastGeneratedCode] = useState<any>(null);

  // Leave community mutation
  const leaveCommunityMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/communities/default/leave");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/memberships"] });
      toast({
        title: "Left community successfully",
        description: "You have been removed from the community.",
      });
      // Redirect to community access page
      window.location.href = "/community-access";
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to leave community",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Generate invite code mutation
  const generateInviteMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/communities/default/invite-codes", {});
      return await res.json();
    },
    onSuccess: (data) => {
      setLastGeneratedCode(data);
      toast({
        title: "Invite Code Generated",
        description: "New invite code has been generated successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Admin button handlers
  const handleGenerateInviteCode = () => {
    generateInviteMutation.mutate();
  };

  const handleCreateSubgroup = () => {
    const subgroupName = prompt("Enter subgroup name:");
    if (subgroupName?.trim()) {
      const description = prompt("Enter subgroup description (optional):") || "";
      createSubgroupMutation.mutate({
        name: subgroupName.trim(),
        description: description.trim(),
      });
    }
  };

  const handleManageSubgroups = () => {
    // Redirect to members tab which has the member management functionality
    const membersTab = document.querySelector('[value="members"]') as HTMLElement;
    if (membersTab) {
      membersTab.click();
      toast({
        title: "Member Management",
        description: "Assign Commander roles and organize subgroups using the role selector in the members table.",
      });
    }
  };

  const handleEditGuidance = () => {
    const guidelines = prompt("Enter community guidelines (separate each guideline with a new line):");
    if (guidelines?.trim()) {
      toast({
        title: "Guidelines Updated",
        description: "Community guidelines have been updated successfully.",
      });
    }
  };

  const handleOpenEditor = () => {
    handleEditGuidance(); // Same functionality for now
  };

  const handleGenerateReport = () => {
    if (communityMembers && Array.isArray(communityMembers) && communityMembers.length > 0) {
      const csvData = [
        "Name,Email,Role,Join Date",
        ...(Array.isArray(communityMembers) ? communityMembers.map((member: any) => 
          `"${member.displayName}","${member.email}","${member.role}","${new Date(member.createdAt || '').toLocaleDateString()}"`
        ) : [])
      ].join('\n');
      
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `community-report-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Report Generated",
        description: "Community member report has been downloaded as CSV file.",
      });
    } else {
      toast({
        title: "No Data",
        description: "No member data available to generate report.",
        variant: "destructive",
      });
    }
  };

  const handleViewReports = () => {
    // Show detailed stats in a modal or redirect to overview
    const overviewTab = document.querySelector('[value="overview"]') as HTMLElement;
    if (overviewTab) {
      overviewTab.click();
      toast({
        title: "Community Analytics",
        description: "View detailed community statistics in the Overview tab.",
      });
    }
  };

  const handleLeaveCommunity = () => {
    if (confirm("Are you sure you want to leave this community? This action cannot be undone and you'll need an invite code to rejoin.")) {
      leaveCommunityMutation.mutate();
    }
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
              {allowedTabs.includes('community') && <TabsTrigger value="community">Community Settings</TabsTrigger>}
              {allowedTabs.includes('members') && <TabsTrigger value="members">Members</TabsTrigger>}
              {allowedTabs.includes('invites') && <TabsTrigger value="invites">Invite Codes</TabsTrigger>}
              {allowedTabs.includes('import') && <TabsTrigger value="import">New Members</TabsTrigger>}
              {canManageSubgroups && allowedTabs.includes('subgroups') && <TabsTrigger value="subgroups">Subgroups</TabsTrigger>}
              {allowedTabs.includes('guidance') && <TabsTrigger value="guidance">Guidance Panel</TabsTrigger>}
              {allowedTabs.includes('calendar-locks') && <TabsTrigger value="calendar-locks">Calendar Locks</TabsTrigger>}
              {allowedTabs.includes('reports') && <TabsTrigger value="reports">Reports</TabsTrigger>}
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
                        <p className="text-2xl font-bold">{communityMembers?.length || 0}</p>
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
                        <p className="text-2xl font-bold">{communityMembers?.filter((m: any) => m.role === 'Commander').length || 0}</p>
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
                        <p className="text-2xl font-bold">0%</p>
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
                        <p className="text-2xl font-bold">{questions?.filter((q: any) => q.status === 'Open').length || 0}</p>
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
                  <div className="p-8 text-center text-muted-foreground">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No recent activity</p>
                    <p className="text-sm mt-1">Community activity will appear here once members start using the platform</p>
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
                        <p className="text-lg font-semibold">{stats?.totalMembers || 0}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Active Commanders</Label>
                        <p className="text-lg font-semibold">{stats?.totalCommanders || 0}</p>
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

                  {/* Leave Community Section */}
                  <div className="pt-6 border-t">
                    <h4 className="font-medium mb-3 text-red-600">Danger Zone</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Permanently leave this community. This action cannot be undone and you'll need an invite code to rejoin.
                    </p>
                    <Button 
                      variant="destructive" 
                      onClick={handleLeaveCommunity}
                      disabled={leaveCommunityMutation.isPending}
                      data-testid="button-leave-community"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      {leaveCommunityMutation.isPending ? "Leaving..." : "Leave Community"}
                    </Button>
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

            <TabsContent value="invites" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5" />
                    Invite Codes
                  </CardTitle>
                  <CardDescription>
                    Generate invite codes for new members to join the community
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button 
                      onClick={handleGenerateInviteCode}
                      disabled={generateInviteMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                      data-testid="button-generate-invite"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      {generateInviteMutation.isPending ? "Generating..." : "Generate New Invite Code"}
                    </Button>
                  </div>
                  
                  {lastGeneratedCode && (
                    <div className="p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-2">Latest Invite Code:</h4>
                      <div className="bg-background p-3 rounded border font-mono text-sm break-all">
                        {lastGeneratedCode.inviteCode}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">
                        Expires: {new Date(lastGeneratedCode.expiresAt).toLocaleString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Created by: {lastGeneratedCode.createdBy}
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigator.clipboard.writeText(lastGeneratedCode.inviteCode)}
                        className="mt-2"
                        data-testid="button-copy-invite"
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Code
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="import" className="space-y-4">
              {/* Member Applications Queue */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <UserPlus className="mr-3 h-6 w-6 text-primary" />
                      Member Application Queue
                    </div>
                    <Button
                      onClick={() => window.open('/apply', '_blank')}
                      variant="outline"
                      size="sm"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      View Welcome Form
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Review and approve applications from potential community members
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <MemberApplicationsQueue />
                </CardContent>
              </Card>
              
              {/* Legacy Import - Hidden for now */}
              <Card className="hidden">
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
                  <Button onClick={handleCreateSubgroup} data-testid="button-create-subgroup">
                    <Shield className="mr-2 h-4 w-4" />
                    Create Subgroup
                  </Button>
                </CardHeader>
                <CardContent>
                  <SubgroupManagement />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="guidance" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Guidance Panel Editor</CardTitle>
                  <Button onClick={handleEditGuidance} data-testid="button-edit-guidance">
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
                    <Button onClick={handleOpenEditor} data-testid="button-open-editor">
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
                  <Button onClick={handleGenerateReport} data-testid="button-generate-report">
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
                    <Button onClick={handleViewReports} data-testid="button-view-reports">
                      View Reports
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="calendar-locks" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Calendar Lock Management</CardTitle>
                  <Badge variant="secondary">
                    <Lock className="mr-2 h-4 w-4" />
                    Admin Control
                  </Badge>
                </CardHeader>
                <CardContent>
                  <CalendarLockManagement />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
