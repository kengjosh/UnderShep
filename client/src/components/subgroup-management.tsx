import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Users, Shield, UserCheck, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCommunityContext } from "@/hooks/use-community-context";

export default function SubgroupManagement() {
  const { toast } = useToast();
  const { currentCommunity } = useCommunityContext();

  // Get subgroups
  const { data: subgroups, isLoading: loadingSubgroups, error: subgroupsError } = useQuery<any[]>({
    queryKey: ["/api/communities", currentCommunity?.id, "subgroups"],
    enabled: !!currentCommunity?.id,
    retry: 1,
    staleTime: 0, // Don't use cached data
  });

  // Get community members
  const { data: communityMembers, isLoading: loadingMembers } = useQuery<any[]>({
    queryKey: ["/api/communities", currentCommunity?.id, "members"],
    enabled: !!currentCommunity?.id,
  });

  // Update subgroup commander mutation
  const updateCommanderMutation = useMutation({
    mutationFn: async ({ subgroupId, commanderId }: { subgroupId: string; commanderId: string }) => {
      const res = await apiRequest("PATCH", `/api/subgroups/${subgroupId}/commander`, { commanderId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "subgroups"] });
      toast({
        title: "Commander Updated",
        description: "Subgroup commander has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update commander",
        variant: "destructive",
      });
    },
  });

  // Assign member to subgroup mutation
  const assignMemberMutation = useMutation({
    mutationFn: async ({ userId, subgroupId }: { userId: string; subgroupId: string | null }) => {
      const res = await apiRequest("PATCH", `/api/users/${userId}/subgroup`, { subgroupId });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "members"] });
      toast({
        title: "Member Assigned",
        description: "Member has been assigned to subgroup successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Assignment Failed",
        description: error.message || "Failed to assign member",
        variant: "destructive",
      });
    },
  });

  // Delete subgroup mutation
  const deleteSubgroupMutation = useMutation({
    mutationFn: async (subgroupId: string) => {
      const res = await apiRequest("DELETE", `/api/subgroups/${subgroupId}`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "subgroups"] });
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "members"] });
      toast({
        title: "Success",
        description: "Subgroup deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete subgroup",
        variant: "destructive",
      });
    },
  });

  const handleAssignMember = (userId: string, subgroupId: string | null) => {
    assignMemberMutation.mutate({ userId, subgroupId });
  };

  const handleUpdateCommander = (subgroupId: string, commanderId: string) => {
    updateCommanderMutation.mutate({ subgroupId, commanderId });
  };

  const handleDeleteSubgroup = (subgroupId: string) => {
    if (confirm('Are you sure you want to delete this subgroup? All members will be unassigned.')) {
      deleteSubgroupMutation.mutate(subgroupId);
    }
  };

  const getCommanderName = (commanderId: string) => {
    const commander = communityMembers?.find((m: any) => m.id === commanderId);
    return commander?.displayName || 'Unknown';
  };

  const getUnassignedMembers = () => {
    return communityMembers?.filter((m: any) => !m.subgroupId) || [];
  };

  const getSubgroupMembers = (subgroupId: string) => {
    return communityMembers?.filter((m: any) => m.subgroupId === subgroupId) || [];
  };

  if (loadingSubgroups || loadingMembers) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground mt-2">Loading subgroups...</p>
      </div>
    );
  }

  if (subgroupsError) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading subgroups: {subgroupsError.message}</p>
        <Button 
          onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "subgroups"] })}
          className="mt-2"
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Subgroup List */}
      {subgroups && subgroups.length > 0 ? (
        <div className="space-y-4">
          {subgroups.map((subgroup: any) => (
            <Card key={subgroup.id} className="border border-border/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-primary" />
                    {subgroup.name}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="flex items-center">
                      <Users className="w-3 h-3 mr-1" />
                      {getSubgroupMembers(subgroup.id).length} members
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteSubgroup(subgroup.id)}
                      disabled={deleteSubgroupMutation.isPending}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Commander Selection */}
                <div className="flex items-center space-x-3">
                  <UserCheck className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Commander:</span>
                  <Select
                    value={subgroup.commanderId}
                    onValueChange={(commanderId) => handleUpdateCommander(subgroup.id, commanderId)}
                    disabled={updateCommanderMutation.isPending}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select commander" />
                    </SelectTrigger>
                    <SelectContent>
                      {communityMembers?.filter((m: any) => {
                        const memberRoles = m.roles || [m.role] || [];
                        return memberRoles.some((role: string) => ['Commander', 'CommunityModerator', 'InstitutionAdmin', 'SuperAdmin'].includes(role));
                      }).map((member: any) => {
                        const memberRoles = member.roles || [member.role] || [];
                        const displayRole = memberRoles.includes('SuperAdmin') ? 'SuperAdmin' :
                                           memberRoles.includes('InstitutionAdmin') ? 'InstitutionAdmin' :
                                           memberRoles.includes('CommunityModerator') ? 'CommunityModerator' :
                                           memberRoles.includes('Commander') ? 'Commander' : 'Member';
                        return (
                          <SelectItem key={member.id} value={member.id}>
                            {member.displayName} ({displayRole})
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                {/* Members in this subgroup */}
                <div>
                  <h4 className="text-sm font-medium mb-2">Members in this subgroup:</h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {getSubgroupMembers(subgroup.id).map((member: any) => (
                      <div key={member.id} className="flex items-center justify-between p-2 bg-muted/30 rounded border">
                        <span className="text-sm">{member.displayName}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleAssignMember(member.id, null)}
                          disabled={assignMemberMutation.isPending}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                    {getSubgroupMembers(subgroup.id).length === 0 && (
                      <p className="text-xs text-muted-foreground">No members assigned yet</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Subgroups Created</h3>
          <p className="text-muted-foreground">
            Create your first subgroup using the button above.
          </p>
        </div>
      )}

      {/* Unassigned Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2 text-orange-600" />
            Unassigned Members ({getUnassignedMembers().length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {getUnassignedMembers().length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {getUnassignedMembers().map((member: any) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950/30 rounded border border-orange-200 dark:border-orange-800">
                  <div>
                    <span className="font-medium">{member.displayName}</span>
                    <Badge className="ml-2" variant="secondary">{member.role}</Badge>
                  </div>
                  <Select
                    value=""
                    onValueChange={(subgroupId) => handleAssignMember(member.id, subgroupId)}
                    disabled={assignMemberMutation.isPending}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Assign to subgroup..." />
                    </SelectTrigger>
                    <SelectContent>
                      {subgroups?.map((subgroup: any) => (
                        <SelectItem key={subgroup.id} value={subgroup.id}>
                          {subgroup.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">
              All members are assigned to subgroups! 🎉
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}