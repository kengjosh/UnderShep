import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { UserCheck, Download, Upload, AlertCircle, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCommunityContext } from "@/hooks/use-community-context";

const roleOptions = [
  { value: "Member", label: "Member", description: "Basic community member" },
  { value: "Commander", label: "Commander", description: "Leads subgroups, mentors members" },
  { value: "CommunityModerator", label: "Community Moderator", description: "Manages community settings" },
  { value: "InstitutionAdmin", label: "Institution Admin", description: "Manages multiple communities" },
  { value: "SuperAdmin", label: "Super Admin", description: "System-wide administration" }
];

// Multi-role selector component
function MultiRoleSelector({ member, onRolesChange, disabled }: {
  member: any;
  onRolesChange: (roles: string[]) => void;
  disabled?: boolean;
}) {
  const [selectedRoles, setSelectedRoles] = useState<string[]>(member.roles || [member.role] || ['Member']);
  const [isOpen, setIsOpen] = useState(false);

  const handleRoleToggle = (roleValue: string, checked: boolean) => {
    let newRoles;
    if (checked) {
      newRoles = [...selectedRoles, roleValue];
    } else {
      newRoles = selectedRoles.filter(r => r !== roleValue);
    }
    
    // Ensure at least one role is always selected
    if (newRoles.length === 0) {
      newRoles = ['Member'];
    }
    
    setSelectedRoles(newRoles);
  };

  const applyChanges = () => {
    onRolesChange(selectedRoles);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          disabled={disabled}
          className="w-48 justify-start text-left"
          data-testid={`button-edit-roles-${member.id}`}
        >
          Edit Roles ({selectedRoles.length})
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-3">Assign Roles</h4>
            <div className="space-y-3">
              {roleOptions.map((role) => (
                <div key={role.value} className="flex items-start space-x-3">
                  <Checkbox
                    id={`role-${member.id}-${role.value}`}
                    checked={selectedRoles.includes(role.value)}
                    onCheckedChange={(checked) => handleRoleToggle(role.value, checked as boolean)}
                    data-testid={`checkbox-role-${role.value}-${member.id}`}
                  />
                  <div className="flex-1">
                    <label 
                      htmlFor={`role-${member.id}-${role.value}`}
                      className="text-sm font-medium leading-none cursor-pointer"
                    >
                      {role.label}
                    </label>
                    <p className="text-xs text-muted-foreground">{role.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end space-x-2 pt-2 border-t">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsOpen(false)}
              data-testid="button-cancel-roles"
            >
              Cancel
            </Button>
            <Button 
              size="sm" 
              onClick={applyChanges}
              data-testid="button-apply-roles"
            >
              Apply Changes
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default function MemberManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { currentCommunity } = useCommunityContext();
  const [searchTerm, setSearchTerm] = useState("");

  // Get community members with roles
  const { data: communityMembers, isLoading, error } = useQuery<any[]>({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "members"] : [],
    enabled: !!currentCommunity?.id,
    retry: 3,
  });

  // Update role mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, newRoles }: { userId: string; newRoles: string[] }) => {
      const res = await apiRequest("PATCH", `/api/users/${userId}/role`, { roles: newRoles });
      return await res.json();
    },
    onSuccess: (data, variables) => {
      if (currentCommunity?.id) {
        queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity.id, "members"] });
      }
      toast({
        title: "Role Updated",
        description: `Successfully updated roles to ${variables.newRoles.join(', ')}`,
      });
    },
    onError: (error: any) => {
      const errorMessage = error.status === 403 ? 
        "You don't have permission to modify this user's roles" :
        error.message || "Please try again";
      
      toast({
        title: "Failed to Update Roles", 
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  // Remove member mutation
  const removeMemberMutation = useMutation({
    mutationFn: async (userId: string) => {
      if (!currentCommunity?.id) throw new Error("No community selected");
      const res = await apiRequest("DELETE", `/api/communities/${currentCommunity.id}/members/${userId}`);
      return await res.json();
    },
    onSuccess: () => {
      if (currentCommunity?.id) {
        queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity.id, "members"] });
      }
      if (currentCommunity?.id) {
        queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity.id, "stats"] });
      }
      toast({
        title: "Member Removed",
        description: "Member has been successfully removed from the community",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Removal Failed",
        description: error.message || "Failed to remove member",
        variant: "destructive",
      });
    },
  });

  // Export data mutation
  const exportMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("GET", "/api/export/csv");
      return await res.json();
    },
    onSuccess: (data) => {
      // Convert to CSV format and download
      const csvContent = convertToCSV(data);
      downloadCSV(csvContent, "waymark_members_export.csv");
      toast({
        title: "Export Successful",
        description: "Member data exported to CSV file",
      });
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "Failed to export member data",
        variant: "destructive",
      });
    },
  });

  const convertToCSV = (data: any[]) => {
    if (!data || data.length === 0) return "";
    
    const headers = ["Display Name", "Email", "Role", "Bible Reading", "Fasting", "Morning Intimacy", "Midnight Prayer", "Meditation", "Monthly Retreat", "Prayer Walk", "Evangelism", "1 Hr Silence"];
    const rows = data.map(row => [
      row.displayName || "",
      row.email || "",
      Array.isArray(row.roles) ? row.roles.join(', ') : (row.role || "Member"),
      row.bibleReading || "",
      row.fasting || "",
      row.morningIntimacy || "",
      row.midnightPrayer || "",
      row.meditation || "",
      row.monthlyRetreat || "",
      row.prayerWalk || "",
      row.evangelism || "",
      row.silenceHour || ""
    ]);
    
    return [headers, ...rows].map(row => 
      row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(",")
    ).join("\n");
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", filename);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Get user's role from membership data
  const { data: memberships } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
  });
  
  const userRoles = memberships?.[0]?.roles || [];
  const hasAdminAccess = userRoles.some((role: string) => ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'].includes(role));
  const primaryRole = userRoles.includes('SuperAdmin') ? 'SuperAdmin' : 
                     userRoles.includes('InstitutionAdmin') ? 'InstitutionAdmin' :
                     userRoles.includes('CommunityModerator') ? 'CommunityModerator' :
                     userRoles.includes('Commander') ? 'Commander' : 'Member';

  // Handle member removal
  const handleRemoveMember = (userId: string, memberName: string) => {
    if (userId === user?.id) {
      toast({
        title: "Cannot Remove Yourself",
        description: "You cannot remove yourself from the community",
        variant: "destructive",
      });
      return;
    }

    const confirmed = confirm(`Are you sure you want to remove ${memberName} from the community? This action cannot be undone.`);
    if (confirmed) {
      removeMemberMutation.mutate(userId);
    }
  };

  if (!hasAdminAccess) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Admin Access Required</h3>
          <p className="text-muted-foreground">You need administrator permissions to manage member roles.</p>
          <p className="text-sm text-muted-foreground mt-2">Current role: {primaryRole || 'Unknown'}</p>
        </CardContent>
      </Card>
    );
  }

  const filteredMembers = communityMembers?.filter(member => 
    member.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <UserCheck className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm font-medium">Total Members</p>
                <p className="text-2xl font-bold text-blue-600">{communityMembers?.length || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
          <CardContent className="p-4">
            <Button 
              className="w-full" 
              data-testid="button-export-data"
              onClick={() => exportMutation.mutate()}
              disabled={exportMutation.isPending}
            >
              {exportMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Export to CSV
            </Button>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
          <CardContent className="p-4">
            <p className="text-sm text-orange-800 dark:text-orange-200 font-medium">Google Sheets Transition</p>
            <p className="text-xs text-orange-700 dark:text-orange-300 mt-1">All members can login with their email and password "password123"</p>
          </CardContent>
        </Card>
      </div>

      {/* Member Role Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <UserCheck className="w-6 h-6 mr-3 text-primary" />
              Member Role Management
            </div>
            <Input
              placeholder="Search members..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
              data-testid="input-search-members"
            />
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading members...</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredMembers.map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-border/30">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="font-semibold text-primary text-sm">
                        {member.displayName.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{member.displayName}</h3>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="text-sm text-muted-foreground">
                      {member.subgroupId ? `Subgroup: ${member.subgroupId.slice(0, 8)}...` : 'No subgroup'}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(member.roles || [member.role]).map((role: string, index: number) => (
                        <Badge 
                          key={index}
                          variant={role === 'Member' ? 'secondary' : 'default'}
                          className={
                            role === 'SuperAdmin' ? 'bg-red-100 text-red-800' :
                            role === 'InstitutionAdmin' ? 'bg-purple-100 text-purple-800' :
                            role === 'CommunityModerator' ? 'bg-blue-100 text-blue-800' :
                            role === 'Commander' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }
                        >
                          {role}
                        </Badge>
                      ))}
                    </div>
                    {member.id === user?.id ? (
                      <div className="w-48 text-center">
                        <Badge variant="outline" className="text-xs">
                          Cannot edit own roles
                        </Badge>
                      </div>
                    ) : (
                      <MultiRoleSelector 
                        member={member}
                        onRolesChange={(newRoles) => updateRoleMutation.mutate({ userId: member.id, newRoles })}
                        disabled={updateRoleMutation.isPending}
                      />
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleRemoveMember(member.id, member.displayName)}
                      disabled={removeMemberMutation.isPending || member.id === user?.id}
                      data-testid={`button-remove-${member.id}`}
                      title={member.id === user?.id ? "Cannot remove yourself" : "Remove member from community"}
                    >
                      {removeMemberMutation.isPending ? (
                        <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
              {filteredMembers.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No members found matching your search.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}