import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Settings, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Community {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
}

interface Membership {
  id: string;
  roles: string[];
  community: Community;
}

export function CommunitySelector() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCommunityId, setSelectedCommunityId] = useState<string>("");

  // Get user's memberships
  const { data: memberships = [], isLoading } = useQuery<Membership[]>({
    queryKey: ["/api/memberships"],
  });

  // Set current community mutation (this would need to be implemented on backend)
  const setCurrentCommunityMutation = useMutation({
    mutationFn: async (communityId: string) => {
      // For now, we'll just store in localStorage and refresh
      localStorage.setItem('currentCommunityId', communityId);
      return { communityId };
    },
    onSuccess: (data) => {
      const community = memberships.find(m => m.community.id === data.communityId)?.community;
      toast({
        title: "Community switched!",
        description: `Now viewing ${community?.name || 'selected community'}`,
      });
      // Invalidate queries to refresh data for new community
      queryClient.invalidateQueries();
      // Refresh the page to load new community data
      window.location.reload();
    },
  });

  const handleCommunityChange = (communityId: string) => {
    setSelectedCommunityId(communityId);
    setCurrentCommunityMutation.mutate(communityId);
  };

  if (isLoading) {
    return <div className="animate-pulse bg-gray-200 h-10 w-64 rounded"></div>;
  }

  if (memberships.length === 0) {
    return (
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            No Communities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            You haven't joined any communities yet.
          </p>
          <Button onClick={() => setLocation("/community-access")} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Join or Create Community
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (memberships.length === 1) {
    const community = memberships[0].community;
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
          <Users className="h-4 w-4" />
          <span className="font-medium">{community.name}</span>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setLocation("/community-access")}
        >
          <Settings className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4" />
        <Select value={selectedCommunityId} onValueChange={handleCommunityChange}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Select a community" />
          </SelectTrigger>
          <SelectContent>
            {memberships.map((membership) => (
              <SelectItem key={membership.community.id} value={membership.community.id}>
                <div className="flex flex-col">
                  <span className="font-medium">{membership.community.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {membership.roles.join(", ")}
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => setLocation("/community-access")}
      >
        <Settings className="h-4 w-4" />
      </Button>
    </div>
  );
}

export default CommunitySelector;