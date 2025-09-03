import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Header from "@/components/header";
import MonthlyGrid from "@/components/monthly-grid";
import DayStatusModal from "@/components/day-status-modal";
import GuidancePanel from "@/components/guidance-panel";
import SimplifiedTracking from "@/components/simplified-tracking";
import CommanderStats from "@/components/commander-stats";
import { apiRequest } from "@/lib/queryClient";
import { Calendar, Users, MessageCircle, Video, CheckCircle, TrendingUp, BookOpen, Clock, Sunrise, Moon, Brain, Mountain, Footprints, UserCheck, BookCheck, VolumeX, ChevronDown, ChevronUp } from "lucide-react";
import { useLocation } from "wouter";
import { useCommunityContext } from "@/hooks/use-community-context";

export default function Dashboard() {
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<{ discipline: string; day: number } | null>(null);
  const [dayStatusModalOpen, setDayStatusModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showAllMembers, setShowAllMembers] = useState(false);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { currentCommunity } = useCommunityContext();

  const { data: user } = useQuery({
    queryKey: ["/api/user"]
  });

  const { data: memberships } = useQuery({
    queryKey: ["/api/memberships"]
  });

  // Get community members for current community only
  const { data: communityMembers } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "members"] : [],
    enabled: !!currentCommunity?.id,
  });

  // Get questions for current community only
  const { data: questions } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/questions", currentCommunity.id] : [],
    queryFn: async () => {
      if (!currentCommunity?.id) return [];
      const response = await fetch(`/api/questions?communityId=${currentCommunity.id}`);
      return response.json();
    },
    enabled: !!currentCommunity?.id,
  });

  // Get meetings for current community only
  const { data: meetings } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/meetings", currentCommunity.id] : [],
    queryFn: async () => {
      if (!currentCommunity?.id) return [];
      const response = await fetch(`/api/meetings?communityId=${currentCommunity.id}`);
      return response.json();
    },
    enabled: !!currentCommunity?.id,
  });

  // Get user discipline targets
  const { data: disciplineTargets } = useQuery({
    queryKey: ["/api/users", selectedUserId, "discipline-targets"],
    enabled: !!selectedUserId
  });

  // Get daily log data for streaks calculation (current month)
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYearForLog = now.getFullYear();
  
  const { data: dailyLog } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "daily-log", currentMonth, currentYearForLog, selectedUserId] : [],
    queryFn: async () => {
      if (!currentCommunity?.id) return null;
      const response = await fetch(`/api/communities/${currentCommunity.id}/daily-log?month=${currentMonth}&year=${currentYearForLog}&userId=${selectedUserId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch daily log: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!selectedUserId && !!currentCommunity?.id
  });


  // Set default selected user to current user
  useEffect(() => {
    if (user && typeof user === 'object' && 'id' in user && user.id && !selectedUserId) {
      setSelectedUserId(user.id as string);
    }
  }, [user, selectedUserId]);

  // Get selected user info
  const selectedUser = (communityMembers && Array.isArray(communityMembers)) 
    ? communityMembers.find((member: any) => member.id === selectedUserId) 
    : null;
  const canEdit = selectedUserId === (user && typeof user === 'object' && 'id' in user ? user.id : null);
  
  // Check if user is a commander
  const userMembership = (memberships && Array.isArray(memberships) && user && typeof user === 'object' && 'id' in user) 
    ? memberships.find((m: any) => m.userId === user.id) 
    : null;
  const isCommander = userMembership?.role === 'Commander';
  const isAdmin = userMembership?.role && ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'].includes(userMembership.role);

  // Toggle lock mutation for admins
  const toggleLockMutation = useMutation({
    mutationFn: async () => {
      if (!currentCommunity?.id) throw new Error("No community selected");
      const res = await apiRequest("PATCH", `/api/communities/${currentCommunity.id}/toggle-lock`);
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

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const currentYear = new Date().getFullYear();
  const years = [
    { value: currentYear, label: currentYear.toString() },
    { value: currentYear - 1, label: (currentYear - 1).toString() },
    { value: currentYear - 2, label: (currentYear - 2).toString() },
    { value: currentYear - 3, label: (currentYear - 3).toString() },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Header />
      
      <main className="flex flex-col overflow-hidden">
        {/* Page Header */}
        <div className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">{canEdit ? 'Dashboard' : `${selectedUser?.displayName || 'Member'}'s Dashboard`}</h2>
              <p className="text-muted-foreground">
                {canEdit ? 'Track your spiritual disciplines' : `Viewing ${selectedUser?.displayName || 'member'}'s progress (read-only)`}
              </p>
              {/* User Selector */}
              <div className="mt-3">
                <Select value={selectedUserId || ""} onValueChange={setSelectedUserId}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="Select member to view..." />
                  </SelectTrigger>
                  <SelectContent>
                    {(communityMembers && Array.isArray(communityMembers)) ? communityMembers.map((member: any) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.displayName} {member.id === (user && typeof user === 'object' && 'id' in user ? user.id : null) && "(You)"}
                      </SelectItem>
                    )) : null}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value.toString()}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year.value} value={year.value.toString()}>
                      {year.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-6 space-y-6">
            
            {/* Streaks Section - First Thing You See */}
            {dailyLog && selectedUserId && (
              <Card className="border-0 shadow-xl bg-gradient-to-br from-green-50 via-card to-emerald-50 dark:from-green-950 dark:via-card dark:to-emerald-950 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    <TrendingUp className="w-6 h-6 mr-3 text-green-600" />
                    🔥 Current Streaks
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{canEdit ? 'Your current discipline streaks' : `${selectedUser?.displayName || 'Member'}'s current streaks`}</p>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                    {Object.entries(dailyLog.entries || {}).map(([discipline, entries]) => {
                      // Calculate current streak
                      const today = new Date();
                      let streak = 0;
                      for (let i = 0; i < 365; i++) {
                        const checkDate = new Date(today);
                        checkDate.setDate(today.getDate() - i);
                        const dateKey = checkDate.getDate().toString();
                        const monthKey = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}`;
                        
                        if (entries && typeof entries === 'object' && monthKey in entries) {
                          const monthData = (entries as any)[monthKey];
                          if (monthData && typeof monthData === 'object' && 
                              dateKey in monthData && monthData[dateKey] === 'completed') {
                            streak++;
                          } else {
                            break;
                          }
                        } else {
                          break;
                        }
                      }
                      
                      const displayName = discipline.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                      
                      // Icon mapping for each discipline
                      const disciplineConfig = {
                        bibleReading: { icon: BookOpen, colors: "from-blue-500 to-indigo-600", bgColors: "from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900" },
                        fasting: { icon: Clock, colors: "from-orange-500 to-red-600", bgColors: "from-orange-50 to-red-100 dark:from-orange-950 dark:to-red-900" },
                        morningIntimacy: { icon: Sunrise, colors: "from-yellow-500 to-orange-600", bgColors: "from-yellow-50 to-orange-100 dark:from-yellow-950 dark:to-orange-900" },
                        midnightPrayer: { icon: Moon, colors: "from-purple-500 to-indigo-600", bgColors: "from-purple-50 to-indigo-100 dark:from-purple-950 dark:to-indigo-900" },
                        meditation: { icon: Brain, colors: "from-green-500 to-teal-600", bgColors: "from-green-50 to-teal-100 dark:from-green-950 dark:to-teal-900" },
                        monthlyRetreat: { icon: Mountain, colors: "from-slate-500 to-gray-600", bgColors: "from-slate-50 to-gray-100 dark:from-slate-950 dark:to-gray-900" },
                        prayerWalk: { icon: Footprints, colors: "from-emerald-500 to-green-600", bgColors: "from-emerald-50 to-green-100 dark:from-emerald-950 dark:to-green-900" },
                        evangelism: { icon: UserCheck, colors: "from-pink-500 to-rose-600", bgColors: "from-pink-50 to-rose-100 dark:from-pink-950 dark:to-rose-900" },
                        completionOfNewTestament: { icon: BookCheck, colors: "from-violet-500 to-purple-600", bgColors: "from-violet-50 to-purple-100 dark:from-violet-950 dark:to-purple-900" },
                        silenceHour: { icon: VolumeX, colors: "from-cyan-500 to-blue-600", bgColors: "from-cyan-50 to-blue-100 dark:from-cyan-950 dark:to-blue-900" }
                      };

                      const config = disciplineConfig[discipline as keyof typeof disciplineConfig] || { 
                        icon: CheckCircle, 
                        colors: "from-gray-500 to-slate-600", 
                        bgColors: "from-gray-50 to-slate-100 dark:from-gray-950 dark:to-slate-900" 
                      };
                      const IconComponent = config.icon;
                      
                      return (
                        <div key={discipline} className={`group relative p-4 bg-gradient-to-br ${config.bgColors} rounded-xl border border-border/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] min-h-[100px] flex flex-col justify-between`}>
                          <div className={`absolute inset-0 bg-gradient-to-br ${config.colors} rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                          <div className="relative flex-1 flex flex-col">
                            <div className="flex items-center justify-between mb-2">
                              <div className={`p-2 rounded-lg bg-gradient-to-br ${config.colors} shadow-md`}>
                                <IconComponent className="w-4 h-4 text-white" />
                              </div>
                              {streak > 0 && (
                                <div className="text-lg">🔥</div>
                              )}
                            </div>
                            <div className="flex-1 flex flex-col justify-between">
                              <div className={`font-bold text-xs leading-tight text-gray-700 dark:text-gray-200 mb-2 line-clamp-2`}>{displayName}</div>
                              <div className={`text-2xl font-black bg-gradient-to-r ${config.colors} bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-200 flex items-center`}>
                                {streak}
                                <span className="text-xs font-normal text-muted-foreground ml-1">days</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }).filter(Boolean)}
                  </div>
                  {(!dailyLog.entries || Object.keys(dailyLog.entries).length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">
                      <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No tracking data yet</p>
                      <p className="text-sm mt-1">Start tracking to build your streaks!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
            
            {/* Community Guidelines */}
            <GuidancePanel />
            
            {/* User Discipline Targets */}
            {disciplineTargets && (
              <Card className="border-0 shadow-xl bg-gradient-to-br from-primary/5 via-card to-secondary/5 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    <TrendingUp className="w-6 h-6 mr-3 text-primary" />
                    {canEdit ? 'My Discipline Targets & Expectations' : `${selectedUser?.displayName || 'Member'}'s Discipline Targets & Expectations`}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Individual goals and expectations from your imported data</p>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {Object.entries(disciplineTargets).filter(([key, value]) => 
                      key !== 'id' && key !== 'userId' && key !== 'communityId' && 
                      key !== 'createdAt' && key !== 'updatedAt' && value
                    ).map(([discipline, target], index) => {
                      const displayName = discipline.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                      let parsedTarget = target;
                      try {
                        parsedTarget = JSON.parse(target as string);
                        if (typeof parsedTarget === 'object' && parsedTarget.target) {
                          parsedTarget = parsedTarget.target;
                        }
                      } catch (e) {
                        // Use as is if not JSON
                      }

                      // Icon mapping for each discipline
                      const disciplineConfig = {
                        bibleReading: { icon: BookOpen, colors: "from-blue-500 to-indigo-600", bgColors: "from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900" },
                        fasting: { icon: Clock, colors: "from-orange-500 to-red-600", bgColors: "from-orange-50 to-red-100 dark:from-orange-950 dark:to-red-900" },
                        morningIntimacy: { icon: Sunrise, colors: "from-yellow-500 to-orange-600", bgColors: "from-yellow-50 to-orange-100 dark:from-yellow-950 dark:to-orange-900" },
                        midnightPrayer: { icon: Moon, colors: "from-purple-500 to-indigo-600", bgColors: "from-purple-50 to-indigo-100 dark:from-purple-950 dark:to-indigo-900" },
                        meditation: { icon: Brain, colors: "from-green-500 to-teal-600", bgColors: "from-green-50 to-teal-100 dark:from-green-950 dark:to-teal-900" },
                        monthlyRetreat: { icon: Mountain, colors: "from-slate-500 to-gray-600", bgColors: "from-slate-50 to-gray-100 dark:from-slate-950 dark:to-gray-900" },
                        prayerWalk: { icon: Footprints, colors: "from-emerald-500 to-green-600", bgColors: "from-emerald-50 to-green-100 dark:from-emerald-950 dark:to-green-900" },
                        evangelism: { icon: UserCheck, colors: "from-pink-500 to-rose-600", bgColors: "from-pink-50 to-rose-100 dark:from-pink-950 dark:to-rose-900" },
                        completionOfNewTestament: { icon: BookCheck, colors: "from-violet-500 to-purple-600", bgColors: "from-violet-50 to-purple-100 dark:from-violet-950 dark:to-purple-900" },
                        silenceHour: { icon: VolumeX, colors: "from-cyan-500 to-blue-600", bgColors: "from-cyan-50 to-blue-100 dark:from-cyan-950 dark:to-blue-900" }
                      };

                      const config = disciplineConfig[discipline as keyof typeof disciplineConfig] || { 
                        icon: CheckCircle, 
                        colors: "from-gray-500 to-slate-600", 
                        bgColors: "from-gray-50 to-slate-100 dark:from-gray-950 dark:to-slate-900" 
                      };
                      const IconComponent = config.icon;
                      
                      return (
                        <div key={discipline} className={`group relative p-4 bg-gradient-to-br ${config.bgColors} rounded-xl border border-border/50 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] min-h-[120px] flex flex-col justify-between`}>
                          <div className={`absolute inset-0 bg-gradient-to-br ${config.colors} rounded-xl opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                          <div className="relative flex-1 flex flex-col">
                            <div className="flex items-center justify-between mb-3">
                              <div className={`p-2 rounded-lg bg-gradient-to-br ${config.colors} shadow-md`}>
                                <IconComponent className="w-5 h-5 text-white" />
                              </div>
                              <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${config.colors} opacity-60`}></div>
                            </div>
                            <div className="flex-1 flex flex-col justify-between">
                              <div className={`font-bold text-sm leading-tight text-gray-700 dark:text-gray-200 mb-2 line-clamp-2`}>{displayName}</div>
                              <div className={`text-xl font-black bg-gradient-to-r ${config.colors} bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-200`}>
                                {String(parsedTarget)}
                              </div>
                            </div>
                          </div>
                          <div className={`mt-3 w-full h-1 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-full overflow-hidden`}>
                            <div className={`h-full bg-gradient-to-r ${config.colors} rounded-full w-0 group-hover:w-full transition-all duration-700 delay-150`}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}


            {/* Commander Stats View */}
            {isCommander && (
              <CommanderStats
                userId={(user && typeof user === 'object' && 'id' in user ? user.id as string : '') || ""}
                month={selectedMonth}
                year={selectedYear}
              />
            )}

            {/* Simplified Daily Tracking */}
            <SimplifiedTracking
              month={selectedMonth}
              year={selectedYear}
              userId={selectedUserId || (user && typeof user === 'object' && 'id' in user ? user.id as string : '') || ""}
              canEdit={canEdit}
              userName={selectedUser?.displayName}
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
                        <div 
                          key={question.id} 
                          className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50 cursor-pointer hover:shadow-md transition-all duration-200 hover:bg-muted/60"
                          onClick={() => setLocation('/questions')}
                          data-testid={`question-item-${question.id}`}
                        >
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
                        <div 
                          key={meeting.id} 
                          className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50 cursor-pointer hover:shadow-md transition-all duration-200 hover:bg-muted/60"
                          onClick={() => setLocation('/meetings')}
                          data-testid={`meeting-item-${meeting.id}`}
                        >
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
                  {(communityMembers && Array.isArray(communityMembers) ? communityMembers.length : 0)} Members
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {communityMembers && Array.isArray(communityMembers) && communityMembers.length > 0 ? (
                    <>
                      {(showAllMembers ? communityMembers : communityMembers.slice(0, 5)).map((member: any, index: number) => (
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
                      ))}
                      {communityMembers.length > 5 && (
                        <div className="flex justify-center pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowAllMembers(!showAllMembers)}
                            className="flex items-center gap-2"
                            data-testid="toggle-members"
                          >
                            {showAllMembers ? (
                              <>
                                <ChevronUp className="w-4 h-4" />
                                Show Less
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4" />
                                Show {communityMembers.length - 5} More
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </>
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

      {selectedDay && (
        <DayStatusModal 
          isOpen={dayStatusModalOpen}
          onClose={() => setDayStatusModalOpen(false)}
          discipline={selectedDay.discipline}
          day={selectedDay.day}
        />
      )}
    </div>
  );
}