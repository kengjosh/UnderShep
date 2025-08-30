import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Header from "@/components/header";
import MonthlyGrid from "@/components/monthly-grid";
import DayStatusModal from "@/components/day-status-modal";
import { apiRequest } from "@/lib/queryClient";
import { Calendar, Users, MessageCircle, Video, CheckCircle, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<{ discipline: string; day: number } | null>(null);
  const [dayStatusModalOpen, setDayStatusModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["/api/user"]
  });

  const { data: memberships } = useQuery({
    queryKey: ["/api/memberships"]
  });

  const { data: communityInfo } = useQuery({
    queryKey: ["/api/communities/info"]
  });

  const { data: communityMembers } = useQuery({
    queryKey: ["/api/communities/default/members"]
  });

  const { data: questions } = useQuery({
    queryKey: ["/api/questions"]
  });

  const { data: meetings } = useQuery({
    queryKey: ["/api/meetings"]
  });

  // Set default selected user to current user
  useEffect(() => {
    if (user && !selectedUserId) {
      setSelectedUserId(user.id);
    }
  }, [user, selectedUserId]);

  // Get selected user info
  const selectedUser = communityMembers?.find((member: any) => member.id === selectedUserId) || user;
  const canEdit = selectedUserId === user?.id;

  // Toggle lock mutation for admins
  const toggleLockMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", "/api/communities/default/toggle-lock");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities/info"] });
    },
  });

  const onCellClick = (discipline: string, day: number) => {
    // Only allow editing own data
    if (!canEdit) return;
    setSelectedDay({ discipline, day });
    setDayStatusModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Header />
      
      <main className="flex flex-col overflow-hidden">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-card/80 to-card/60 backdrop-blur-sm border-b border-border/50 px-6 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Dashboard</h2>
                <p className="text-muted-foreground text-lg">
                  {new Date().toLocaleDateString('en-US', { 
                    month: 'long', 
                    year: 'numeric' 
                  })} - Track your spiritual disciplines
                </p>
                {/* User Selector */}
                <div className="mt-4">
                  <Select value={selectedUserId || ""} onValueChange={setSelectedUserId}>
                    <SelectTrigger className="w-64">
                      <SelectValue placeholder="Select member to view..." />
                    </SelectTrigger>
                    <SelectContent>
                      {communityMembers?.map((member: any) => (
                        <SelectItem key={member.id} value={member.id}>
                          {member.displayName} {member.id === user?.id && "(You)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-6 space-y-6">
            
            {/* Monthly Grid */}
            <MonthlyGrid 
              selectedUserId={selectedUserId}
              onCellClick={onCellClick}
              canEdit={canEdit}
            />

            {/* Side Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Questions Section */}
              <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-xl font-bold flex items-center">
                    <MessageCircle className="w-6 h-6 mr-3 text-primary" />
                    Recent Questions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {questions && Array.isArray(questions) && questions.length > 0 ? (
                      questions.slice(0, 2).map((question: any) => (
                        <div key={question.id} className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50">
                          <h3 className="font-semibold text-sm mb-2">{question.title}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">{question.body}</p>
                          <div className="flex items-center justify-between mt-3">
                            <Badge variant="outline" className="text-xs">
                              {question.status}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(question.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-muted-foreground">
                        <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No questions yet</p>
                        <p className="text-sm mt-1">Questions will appear here when asked</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Meetings Section */}
              <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-xl font-bold flex items-center">
                    <Calendar className="w-6 h-6 mr-3 text-primary" />
                    Upcoming Meetings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {meetings && Array.isArray(meetings) && meetings.length > 0 ? (
                      meetings.slice(0, 2).map((meeting: any) => (
                        <div key={meeting.id} className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold">Meeting with Commander</span>
                            <span className="px-3 py-1 text-xs bg-green-100 text-green-800 rounded-full font-medium">
                              <CheckCircle className="w-3 h-3 inline mr-1" />
                              Confirmed
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{meeting.notes || "Review progress and prayer requests"}</p>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3 mr-2" />
                            <span>{new Date(meeting.startsAt).toLocaleDateString()}</span>
                            <Video className="w-3 h-3 ml-4 mr-2" />
                            <span>{meeting.location || "Online"}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-muted-foreground">
                        <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No meetings scheduled</p>
                        <p className="text-sm mt-1">Meetings will appear here when scheduled</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Community Progress */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl font-bold flex items-center">
                  <Users className="w-6 h-6 mr-3 text-primary" />
                  Community Members
                </CardTitle>
                <Badge variant="outline" className="text-sm">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  {communityMembers?.length || 0} Members
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {communityMembers && communityMembers.length > 0 ? (
                    communityMembers.map((member, index) => (
                      <div key={member.id} className="p-4 rounded-xl border transition-all duration-300 hover:shadow-md bg-gradient-to-br from-muted/30 to-muted/10 border-border/30 hover:bg-muted/40">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-muted text-muted-foreground font-bold text-sm">
                            {member.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-semibold">
                              {member.displayName}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {member.role}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-muted-foreground">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No community members yet</p>
                      <p className="text-sm mt-1">Members will appear here once they join</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <DayStatusModal 
        isOpen={dayStatusModalOpen}
        onClose={() => setDayStatusModalOpen(false)}
        selectedDay={selectedDay}
        selectedUserId={selectedUserId}
        canEdit={canEdit}
      />
    </div>
  );
}