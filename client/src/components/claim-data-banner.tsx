import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useCommunityContext } from "@/hooks/use-community-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { UserPlus, Clock, CheckCircle, AlertCircle } from "lucide-react";

interface UnclaimedUser {
  id: string;
  displayName: string;
  dailyLogCount: number;
}

export default function ClaimDataBanner() {
  const { currentCommunity } = useCommunityContext();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Get unclaimed users
  const { data: unclaimedUsers, isLoading } = useQuery<UnclaimedUser[]>({
    queryKey: ["/api/unclaimed-users"],
  });

  // Claim user mutation
  const claimMutation = useMutation({
    mutationFn: async (importedUserId: string) => {
      const res = await apiRequest("POST", "/api/claim-user", { importedUserId });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to claim user data");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/unclaimed-users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "daily-log"] });
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "members"] });
      setIsDialogOpen(false);
      setSelectedUserId(null);
    },
    onError: (error) => {
      console.error("Claim data error:", error);
    },
  });

  if (isLoading || !unclaimedUsers || unclaimedUsers.length === 0) {
    return null;
  }

  const handleClaim = () => {
    if (selectedUserId) {
      claimMutation.mutate(selectedUserId);
    }
  };

  return (
    <Alert className="mb-6 border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
      <UserPlus className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <div>
          <strong>Claim Your Data:</strong> We found {unclaimedUsers.length} imported record(s) that might be yours. 
          Click to claim your historical accountability data.
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" data-testid="button-view-claimable">
              View Available Data
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Claim Your Imported Data</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Select the name that belongs to you to claim all associated accountability data:
              </p>
              
              <div className="grid gap-3 max-h-96 overflow-y-auto">
                {unclaimedUsers.map((user) => (
                  <Card 
                    key={user.id} 
                    className={`cursor-pointer transition-colors ${
                      selectedUserId === user.id 
                        ? 'ring-2 ring-primary border-primary' 
                        : 'hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedUserId(user.id)}
                    data-testid={`card-claimable-user-${user.id}`}
                  >
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <div>
                          <h3 className="font-medium">{user.displayName}</h3>
                          <p className="text-sm text-muted-foreground">
                            {user.dailyLogCount} daily log record(s)
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">
                          <Clock className="w-3 h-3 mr-1" />
                          August 2025
                        </Badge>
                        {selectedUserId === user.id && (
                          <CheckCircle className="w-5 h-5 text-primary" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {claimMutation.isError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div>
                      <p className="font-medium">Failed to claim data</p>
                      <p className="text-sm mt-1">
                        {claimMutation.error?.message || "An unexpected error occurred. Please try again or contact support."}
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex justify-between items-center pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  {selectedUserId ? 'Ready to claim selected data' : 'Select a name to continue'}
                </p>
                <div className="space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                    disabled={claimMutation.isPending}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleClaim}
                    disabled={!selectedUserId || claimMutation.isPending}
                    data-testid="button-claim-data"
                  >
                    {claimMutation.isPending ? 'Claiming...' : 'Claim My Data'}
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </AlertDescription>
    </Alert>
  );
}