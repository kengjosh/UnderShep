import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Header from "@/components/header";
import GuidancePanel from "@/components/guidance-panel";
import MonthlyGrid from "@/components/monthly-grid";
import QuestionModal from "@/components/question-modal";
import DayStatusModal from "@/components/day-status-modal";
import ClaimDataBanner from "@/components/claim-data-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, Moon, Heart, Star, Leaf, Target, TrendingUp, Calendar, MessageCircle, Plus, Clock, Video, BarChart3, CheckCircle, Users, Lock, Unlock } from "lucide-react";

export default function Dashboard() {
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [dayStatusModalOpen, setDayStatusModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<{ discipline: string; day: number } | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Start with August 2025 where the imported data is
  const [currentMonth, setCurrentMonth] = useState(8); // August
  const [currentYear, setCurrentYear] = useState(2025);

  // Get user's memberships
  const { data: memberships } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
  });

  // Get user's questions
  const { data: questions } = useQuery<any[]>({
    queryKey: ["/api/questions"],
  });

  // Get user's meetings
  const { data: meetings } = useQuery<any[]>({
    queryKey: ["/api/meetings"],
  });

  // Get user data with role information
  const { data: user } = useQuery<any>({
    queryKey: ["/api/user"],
  });

  // Get community members
  const { data: communityMembers } = useQuery<any[]>({
    queryKey: ["/api/communities/default/members"],
  });

  // Get community info with lock status - using membership to find community
  const { data: community } = useQuery<any>({
    queryKey: ["/api/communities/info"],
  });

  // Get discipline targets for selected user
  const { data: disciplineTargets } = useQuery<any>({
    queryKey: ["/api/users", selectedUserId || user?.id, "discipline-targets"],
    queryFn: async () => {
      const userId = selectedUserId || user?.id;
      if (!userId) return null;
      const res = await apiRequest("GET", `/api/users/${userId}/discipline-targets`);
      return await res.json();
    },
    enabled: !!(selectedUserId || user?.id),
  });

  // Set default selected user to current user when user data loads
  React.useEffect(() => {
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

  const mockStats = {
    currentStreak: 12,
    monthlyCompletion: 78,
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
                  {!canEdit && (
                    <p className="text-xs text-muted-foreground mt-1">Viewing {selectedUser?.displayName}'s progress (read-only)</p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-6">
                <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20">
                <div className="flex items-center justify-center mb-2">
                  <Target className="w-5 h-5 text-primary mr-2" />
                  <p className="text-sm font-medium">Current Streak</p>
                </div>
                <p className="text-3xl font-bold text-primary" data-testid="text-current-streak">
                  {mockStats.currentStreak}
                </p>
                <p className="text-xs text-muted-foreground">days</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 rounded-xl border border-green-500/20">
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                  <p className="text-sm font-medium">This Month</p>
                </div>
                <p className="text-3xl font-bold text-green-600" data-testid="text-monthly-completion">
                  {mockStats.monthlyCompletion}
                </p>
                <p className="text-xs text-muted-foreground">% complete</p>
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Claim Data Banner */}
          <ClaimDataBanner />
          
          {/* Guidance Panel */}
          <GuidancePanel />

          {/* Personal Targets */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center">
                <Target className="w-6 h-6 mr-3 text-primary" />
                My Discipline Targets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="group text-center p-4 bg-gradient-to-br from-blue-500/10 to-blue-500/5 rounded-xl border border-blue-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Bible Reading</p>
                  <p className="text-xs text-muted-foreground">{disciplineTargets?.bibleReading || "Not set"}</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 rounded-xl border border-purple-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Moon className="w-8 h-8 text-purple-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Fasting</p>
                  <p className="text-xs text-muted-foreground">{disciplineTargets?.fasting || "Not set"}</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-red-500/10 to-red-500/5 rounded-xl border border-red-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Heart className="w-8 h-8 text-red-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Morning Intimacy</p>
                  <p className="text-xs text-muted-foreground">{disciplineTargets?.morningIntimacy || "Not set"}</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 rounded-xl border border-yellow-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Star className="w-8 h-8 text-yellow-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Midnight Prayer</p>
                  <p className="text-xs text-muted-foreground">{disciplineTargets?.midnightPrayer || "Not set"}</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 rounded-xl border border-green-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Leaf className="w-8 h-8 text-green-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Meditation</p>
                  <p className="text-xs text-muted-foreground">{disciplineTargets?.meditation || "Not set"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Admin Controls - Show for admins only */}
          {user && ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'].includes(user.role) && (
            <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
              <CardHeader>
                <CardTitle className="text-yellow-800 dark:text-yellow-200 flex items-center">
                  {community?.isProgressLocked ? <Lock className="w-5 h-5 mr-2" /> : <Unlock className="w-5 h-5 mr-2" />}
                  Admin Controls
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Progress Sheet Status</p>
                    <p className="text-xs text-muted-foreground">
                      {community?.isProgressLocked ? 'Locked - Members cannot edit progress' : 'Unlocked - Members can edit progress'}
                    </p>
                  </div>
                  <Button
                    onClick={() => toggleLockMutation.mutate()}
                    disabled={toggleLockMutation.isPending}
                    variant={community?.isProgressLocked ? "destructive" : "default"}
                    data-testid="button-toggle-lock"
                  >
                    {toggleLockMutation.isPending ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : community?.isProgressLocked ? (
                      <Unlock className="w-4 h-4 mr-2" />
                    ) : (
                      <Lock className="w-4 h-4 mr-2" />
                    )}
                    {community?.isProgressLocked ? 'Unlock Sheet' : 'Lock Sheet'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Monthly Tracking Grid */}
          <MonthlyGrid 
            month={currentMonth}
            year={currentYear}
            onCellClick={onCellClick}
            isLocked={community?.isProgressLocked || false}
            canEdit={canEdit && !community?.isProgressLocked}
            selectedUserId={selectedUserId !== user?.id ? selectedUserId || undefined : undefined}
          />

          {/* Quick Actions & Recent Activity */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Questions Panel */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center">
                  <MessageCircle className="w-5 h-5 mr-3 text-primary" />
                  Questions for Commander
                </CardTitle>
                <Button 
                  onClick={() => setQuestionModalOpen(true)}
                  data-testid="button-ask-question"
                  className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ask Question
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {questions && Array.isArray(questions) && questions.length > 0 ? (
                    questions.slice(0, 2).map((question: any) => (
                      <div key={question.id} className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50 hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">{question.title}</span>
                          <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                            question.priority === 'High' ? 'bg-red-100 text-red-800' :
                            question.priority === 'Normal' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {question.priority}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{question.body}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Clock className="w-3 h-3 mr-2" />
                          <span>{new Date(question.createdAt).toLocaleDateString()}</span>
                          <span className={`ml-auto px-2 py-1 rounded-full font-medium ${
                            question.status === 'Answered' ? 'bg-green-100 text-green-700' :
                            question.status === 'InProgress' ? 'bg-blue-100 text-blue-700' :
                            'bg-orange-100 text-orange-700'
                          }`}>
                            {question.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 border border-dashed border-border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">No questions yet</p>
                      <button 
                        className="text-sm text-primary hover:underline mt-1"
                        onClick={() => setQuestionModalOpen(true)}
                      >
                        Ask your first question
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Meetings Panel */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center">
                  <Calendar className="w-5 h-5 mr-3 text-primary" />
                  Meetings
                </CardTitle>
                <Button 
                  data-testid="button-book-meeting"
                  className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Book Meeting
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {meetings && Array.isArray(meetings) && meetings.length > 0 ? (
                    meetings.slice(0, 2).map((meeting: any) => (
                      <div key={meeting.id} className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50 hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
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
                    <div className="p-3 border border-dashed border-border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">No meetings scheduled</p>
                      <button className="text-sm text-primary hover:underline mt-1">
                        View available times
                      </button>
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
                Community Progress
              </CardTitle>
              <Badge variant="outline" className="text-sm">
                <TrendingUp className="w-4 h-4 mr-1" />
                4 Active Members
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: "You", percentage: 82, color: "blue", rank: 2 },
                  { name: "John S.", percentage: 91, color: "green", rank: 1 },
                  { name: "Sarah J.", percentage: 76, color: "yellow", rank: 3 },
                  { name: "Michael C.", percentage: 88, color: "green", rank: 4 },
                ].sort((a, b) => b.percentage - a.percentage).map((member, index) => (
                  <div key={member.name} className={`p-4 rounded-xl border transition-all duration-300 hover:shadow-md ${
                    member.name === "You" 
                      ? "bg-primary/5 border-primary/20 hover:bg-primary/10" 
                      : "bg-gradient-to-br from-muted/30 to-muted/10 border-border/30 hover:bg-muted/40"
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-600 text-white' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <h3 className={`font-semibold ${member.name === "You" ? "text-primary" : ""}`}>
                            {member.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Overall completion this month
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${
                          member.color === 'green' ? 'text-green-600' : 
                          member.color === 'yellow' ? 'text-yellow-600' :
                          member.color === 'blue' ? 'text-primary' : 'text-muted-foreground'
                        }`}>
                          {member.percentage}%
                        </div>
                        <div className="w-20 bg-muted/50 rounded-full h-2 mt-1">
                          <div 
                            className={`h-2 rounded-full transition-all duration-1000 ${
                              member.color === 'green' ? 'bg-gradient-to-r from-green-500 to-green-600' : 
                              member.color === 'yellow' ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                              member.color === 'blue' ? 'bg-gradient-to-r from-primary to-primary/80' :
                              'bg-gradient-to-r from-gray-400 to-gray-500'
                            }`}
                            style={{ width: `${member.percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Discipline Breakdown */}
              <div className="mt-6 pt-6 border-t border-border/50">
                <h3 className="font-semibold mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Community Discipline Averages
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[
                    { label: "Bible Reading", percentage: 87, icon: BookOpen },
                    { label: "Morning Intimacy", percentage: 81, icon: Heart },
                    { label: "Midnight Prayer", percentage: 79, icon: Star },
                    { label: "Fasting", percentage: 63, icon: Moon },
                    { label: "Meditation", percentage: 89, icon: Leaf },
                  ].map((item, index) => (
                    <div key={index} className="text-center p-3 bg-gradient-to-br from-muted/20 to-muted/5 rounded-lg border border-border/20">
                      <item.icon className={`w-6 h-6 mx-auto mb-2 ${
                        item.percentage >= 80 ? 'text-green-600' : 
                        item.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`} />
                      <div className={`text-xl font-bold mb-1 ${
                        item.percentage >= 80 ? 'text-green-600' : 
                        item.percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {item.percentage}%
                      </div>
                      <div className="text-xs text-muted-foreground">{item.label}</div>
                      <div className="w-full bg-muted/50 rounded-full h-2 mt-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-1000 ${
                            item.percentage >= 80 ? 'bg-gradient-to-r from-green-500 to-green-600' :
                            item.percentage >= 60 ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                            'bg-gradient-to-r from-red-500 to-red-600'
                          }`}
                          style={{ width: `${item.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          </div>
        </div>
      </main>

      <QuestionModal 
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
      />

      <DayStatusModal
        isOpen={dayStatusModalOpen}
        onClose={() => setDayStatusModalOpen(false)}
        discipline={selectedDay?.discipline || ""}
        day={selectedDay?.day || 1}
      />
    </div>
  );
}
