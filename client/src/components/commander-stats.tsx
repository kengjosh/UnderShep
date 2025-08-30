import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, TrendingUp, Calendar, Target, Zap, Clock } from "lucide-react";

interface CommanderStatsProps {
  userId: string;
  month: number;
  year: number;
}

interface MemberStats {
  id: string;
  displayName: string;
  streak: number;
  completionPercent: number;
  lastUpdated: string;
  weeklyStats: {
    thisWeek: number;
    lastWeek: number;
  };
}

export default function CommanderStats({ userId, month, year }: CommanderStatsProps) {
  // Get subgroup members
  const { data: subgroupMembers, isLoading } = useQuery({
    queryKey: ["/api/commanders", userId, "subgroup-members"],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/commanders/${userId}/subgroup-members`);
      return await res.json();
    },
  });

  // Get members stats
  const { data: memberStats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["/api/commanders", userId, "member-stats", month, year],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/commanders/${userId}/member-stats?month=${month}&year=${year}`);
      return await res.json();
    },
    enabled: !!subgroupMembers?.length,
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading commander statistics...</p>
        </CardContent>
      </Card>
    );
  }

  if (!subgroupMembers?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Your Subgroup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Users className="h-12 w-12 mx-auto mb-4 opacity-50 text-muted-foreground" />
            <p className="text-muted-foreground">No members assigned to your subgroup yet</p>
            <p className="text-sm text-muted-foreground mt-1">Contact your community admin to assign members</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStreakColor = (streak: number) => {
    if (streak >= 10) return "text-green-600 bg-green-100";
    if (streak >= 5) return "text-yellow-600 bg-yellow-100";
    if (streak >= 2) return "text-blue-600 bg-blue-100";
    return "text-gray-600 bg-gray-100";
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Users className="h-5 w-5 text-blue-500" />
            </div>
            <div className="text-2xl font-bold">{subgroupMembers.length}</div>
            <p className="text-sm text-muted-foreground">Members</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
            </div>
            <div className="text-2xl font-bold">
              {memberStats ? Math.round(memberStats.reduce((acc: number, member: MemberStats) => acc + member.completionPercent, 0) / memberStats.length) : 0}%
            </div>
            <p className="text-sm text-muted-foreground">Avg Completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Zap className="h-5 w-5 text-orange-500" />
            </div>
            <div className="text-2xl font-bold">
              {memberStats ? Math.round(memberStats.reduce((acc: number, member: MemberStats) => acc + member.streak, 0) / memberStats.length) : 0}
            </div>
            <p className="text-sm text-muted-foreground">Avg Streak</p>
          </CardContent>
        </Card>
      </div>

      {/* Member Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Subgroup Member Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isStatsLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading member statistics...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {memberStats?.map((member: MemberStats) => (
                <div key={member.id} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-semibold">
                          {member.displayName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium">{member.displayName}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          Last updated: {new Date(member.lastUpdated).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStreakColor(member.streak)}>
                        {member.streak} day streak
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Monthly Completion</span>
                      <span className="font-medium">{member.completionPercent}%</span>
                    </div>
                    <Progress value={member.completionPercent} className="h-2" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">This Week</span>
                      <span className="font-medium">{member.weeklyStats?.thisWeek || 0}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Last Week</span>
                      <span className="font-medium">{member.weeklyStats?.lastWeek || 0}%</span>
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 mx-auto mb-4 opacity-50 text-muted-foreground" />
                  <p className="text-muted-foreground">No statistics available yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Member data will appear as they start tracking</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}