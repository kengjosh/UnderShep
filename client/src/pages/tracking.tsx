import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import DisciplineCarousel from "@/components/discipline-carousel";
import MonthlyTargetsModal from "@/components/monthly-targets-modal";
import MonthlyCompletionGoals from "@/components/monthly-completion-goals";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Target, CheckCircle, TrendingUp, BookOpen, Clock, Sunrise, Moon, Brain, Mountain, Footprints, UserCheck, BookCheck, VolumeX, Lock, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useCommunityContext } from "@/hooks/use-community-context";

const dailyDisciplines = [
  { key: "bibleReading", label: "Bible Reading", icon: "📖" },
  { key: "fasting", label: "Fasting", icon: "⏰" },
  { key: "morningIntimacy", label: "Morning Intimacy", icon: "🌅" },
  { key: "midnightPrayer", label: "Midnight Prayer", icon: "🌙" },
  { key: "meditation", label: "Meditation", icon: "🧘" },
];

export default function Tracking() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showTargetsModal, setShowTargetsModal] = useState(false);
  const { currentCommunity, isAdmin, isCommander } = useCommunityContext();

  // Get current user data
  const { data: user } = useQuery<any>({
    queryKey: ["/api/user"],
  });

  // Get community members for current community only
  const { data: communityMembers } = useQuery<any[]>({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "members"] : [],
    enabled: !!currentCommunity?.id,
  });

  // Get user discipline targets
  const { data: disciplineTargets } = useQuery({
    queryKey: ["/api/users", selectedUserId, "discipline-targets"],
    enabled: !!selectedUserId
  });

  // Get calendar locks for current community
  const { data: calendarLocks } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "calendar-locks"] : [],
    enabled: !!currentCommunity?.id,
  });

  // Get daily log data for current community
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "daily-log", selectedMonth, selectedYear, selectedUserId] : [],
    queryFn: async () => {
      if (!currentCommunity?.id) return null;
      const userIdParam = selectedUserId ? `&userId=${selectedUserId}` : '';
      const res = await apiRequest("GET", `/api/communities/${currentCommunity.id}/daily-log?month=${selectedMonth}&year=${selectedYear}${userIdParam}`);
      return await res.json();
    },
    enabled: !!currentCommunity?.id,
  });


  // Set default selected user to current user when user data loads
  React.useEffect(() => {
    if (user && !selectedUserId) {
      setSelectedUserId(user.id);
    }
  }, [user, selectedUserId]);

  // Get selected user info
  const selectedUser = communityMembers?.find((member: any) => member.id === selectedUserId) || user;
  
  // Admin status comes from community context (already isolated per community)
  
  // Check if current month is locked
  const isMonthLocked = calendarLocks?.some((lock: any) => 
    lock.month === selectedMonth && 
    lock.year === selectedYear && 
    lock.isLocked
  );
  
  // Determine if user can edit (own calendar, not locked, or admin override)
  const canEdit = selectedUserId === user?.id && (!isMonthLocked || isAdmin);
  
  // Get current date info
  const today = new Date();
  const isCurrentMonth = selectedMonth === today.getMonth() + 1 && selectedYear === today.getFullYear();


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
    <div className="min-h-screen bg-background">
      <Header />
      <main className="flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">{canEdit ? 'My Tracking' : `${selectedUser?.displayName}'s Tracking`}</h2>
              <p className="text-muted-foreground">
                {canEdit ? 'Detailed view of your spiritual discipline tracking' : `Viewing ${selectedUser?.displayName}'s progress (read-only)`}
              </p>
              {/* User Selector */}
              <div className="mt-3">
                <Select value={selectedUserId || ""} onValueChange={setSelectedUserId}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="Select member to view..." />
                  </SelectTrigger>
                  <SelectContent>
                    {communityMembers?.map((member: any) => (
                      <SelectItem key={member.id} value={member.id}>
                        {member.displayName} {member.id === user?.id && "(You)"}
                      </SelectItem>
                    )) || []}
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
              
              {isMonthLocked && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <Lock className="h-3 w-3" />
                  {isAdmin ? "Locked (Admin Override)" : "Locked"}
                </Badge>
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          
          {isLoading ? (
            <Card>
              <CardContent className="p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading tracking data...</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Quick Daily Check-in - Available to all users */}
              {isCurrentMonth && (
                <div>
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    {canEdit ? 'Quick Daily Check-in' : `${selectedUser?.displayName}'s Daily Check-in`}
                  </h2>
                  <DisciplineCarousel
                    mode="checkin"
                    month={selectedMonth}
                    year={selectedYear}
                    userId={selectedUserId || user?.id || ""}
                    canEdit={canEdit}
                    dailyLog={dailyLog}
                    onStatusUpdate={() => {
                      // Refresh data after status update
                    }}
                  />
                </div>
              )}

              {/* Monthly Progress - Available to all users */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    {canEdit ? 'Monthly Progress' : `${selectedUser?.displayName}'s Monthly Progress`}
                  </h2>
                  {!isAdmin && (
                    <Badge variant="secondary" className="text-xs">
                      Completion Goals Only
                    </Badge>
                  )}
                </div>
                <DisciplineCarousel
                  mode="progress"
                  month={selectedMonth}
                  year={selectedYear}
                  userId={selectedUserId || user?.id || ""}
                  canEdit={canEdit}
                  dailyLog={dailyLog}
                />
              </div>

              {/* User Discipline Targets - Only for Admins */}
              {disciplineTargets && isAdmin && (
                <Card className="border-0 shadow-xl bg-gradient-to-br from-primary/5 via-card to-secondary/5 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                      <TrendingUp className="w-6 h-6 mr-3 text-primary" />
                      {canEdit ? 'My Discipline Targets & Expectations' : `${selectedUser?.displayName}'s Discipline Targets & Expectations`}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">Individual goals and expectations from your imported data</p>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {Object.entries(disciplineTargets).filter(([key, value]) => {
                        // Skip system fields
                        if (['id', 'userId', 'communityId', 'createdAt', 'updatedAt'].includes(key) || !value) {
                          return false;
                        }
                        
                        // For monthly completion goals, only show if viewing current month AND they're checked
                        const isCurrentMonth = selectedMonth === new Date().getMonth() + 1 && selectedYear === new Date().getFullYear();
                        const monthlyCompletionGoals = ['monthlyRetreat', 'prayerWalk', 'evangelism', 'completionOfNewTestament', 'silenceHour'];
                        
                        if (monthlyCompletionGoals.includes(key)) {
                          return isCurrentMonth && value === 'Yes';
                        }
                        
                        // For discipline targets (admin-set values), always show if they exist
                        return true;
                      }).map(([discipline, target], index) => {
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

              {/* Monthly Completion Goals - Only when viewing own account */}
              {(!selectedUserId || selectedUserId === user?.id) && (
                <MonthlyCompletionGoals
                  month={selectedMonth}
                  year={selectedYear}
                  userId={selectedUserId || user?.id || ""}
                  canEdit={canEdit}
                />
              )}

              {/* Update Monthly Plan - Only for Admins */}
              {isAdmin && (
                <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold flex items-center">
                      <Target className="w-6 h-6 mr-3 text-primary" />
                      Update Monthly Plan
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">Set your monthly targets and discipline goals</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowTargetsModal(true)}
                        data-testid="update-targets"
                        className="w-full"
                      >
                        <Target className="w-4 h-4 mr-2" />
                        Update Monthly Targets
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}

        </div>
      </main>

      {/* Monthly Targets Modal - Only for Admins */}
      {isAdmin && (
        <MonthlyTargetsModal
          isOpen={showTargetsModal}
          onClose={() => setShowTargetsModal(false)}
          userId={selectedUserId || user?.id || ""}
          month={selectedMonth}
          year={selectedYear}
        />
      )}
    </div>
  );
}
