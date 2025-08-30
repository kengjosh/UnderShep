import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import DisciplineCarousel from "@/components/discipline-carousel";
import MonthlyTargetsModal from "@/components/monthly-targets-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Target, CheckCircle, TrendingUp, BookOpen, Clock, Sunrise, Moon, Brain, Mountain, Footprints, UserCheck, BookCheck, VolumeX } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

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

  // Get current user data
  const { data: user } = useQuery<any>({
    queryKey: ["/api/user"],
  });

  // Get community members
  const { data: communityMembers } = useQuery<any[]>({
    queryKey: ["/api/communities/default/members"],
  });

  // Get user discipline targets
  const { data: disciplineTargets } = useQuery({
    queryKey: ["/api/users", selectedUserId, "discipline-targets"],
    enabled: !!selectedUserId
  });

  // Get daily log data
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: ["/api/communities/default/daily-log", selectedMonth, selectedYear, selectedUserId],
    queryFn: async () => {
      const userIdParam = selectedUserId ? `&userId=${selectedUserId}` : '';
      const res = await apiRequest("GET", `/api/communities/default/daily-log?month=${selectedMonth}&year=${selectedYear}${userIdParam}`);
      return await res.json();
    },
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
              {/* Quick Daily Check-in */}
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

              {/* Monthly Progress */}
              <div>
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  {canEdit ? 'Monthly Progress' : `${selectedUser?.displayName}'s Monthly Progress`}
                </h2>
                <DisciplineCarousel
                  mode="progress"
                  month={selectedMonth}
                  year={selectedYear}
                  userId={selectedUserId || user?.id || ""}
                  canEdit={canEdit}
                  dailyLog={dailyLog}
                />
              </div>

              {/* Monthly Plan */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    {canEdit ? 'Update Monthly Plan' : `${selectedUser?.displayName}'s Monthly Plan`}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Monthly Targets */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-medium">Monthly Targets</h4>
                        {canEdit && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowTargetsModal(true)}
                            data-testid="update-targets"
                          >
                            Update Targets
                          </Button>
                        )}
                      </div>
                      
                      {disciplineTargets && Object.keys(disciplineTargets).length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {Object.entries(disciplineTargets).filter(([key, value]) => 
                            key !== 'id' && key !== 'userId' && key !== 'communityId' && 
                            key !== 'createdAt' && key !== 'updatedAt' && value
                          ).map(([discipline, target]: [string, any]) => {
                            const disciplineInfo = dailyDisciplines.find(d => d.key === discipline);
                            let parsedTarget = target;
                            try {
                              parsedTarget = JSON.parse(target as string);
                              if (typeof parsedTarget === 'object' && parsedTarget.target) {
                                parsedTarget = parsedTarget.target;
                              }
                            } catch (e) {
                              // Use as is if not JSON
                            }
                            
                            return (
                              <div key={discipline} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                                <div className="flex items-center gap-2">
                                  <span>{disciplineInfo?.icon}</span>
                                  <span className="text-sm">{disciplineInfo?.label}</span>
                                </div>
                                <Badge variant="secondary">{String(parsedTarget)}</Badge>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">
                          {canEdit ? 'No monthly targets set yet.' : 'No monthly targets set.'}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

        </div>
      </main>

      {/* Monthly Targets Modal - Only show when can edit */}
      {canEdit && (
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
