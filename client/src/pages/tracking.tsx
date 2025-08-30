import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/header";
import MonthlyGrid from "@/components/monthly-grid";
import DayStatusModal from "@/components/day-status-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Tracking() {
  const [dayStatusModalOpen, setDayStatusModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<{ discipline: string; day: number } | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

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

  // Set default selected user to current user when user data loads
  React.useEffect(() => {
    if (user && !selectedUserId) {
      setSelectedUserId(user.id);
    }
  }, [user, selectedUserId]);

  // Get selected user info
  const selectedUser = communityMembers?.find((member: any) => member.id === selectedUserId) || user;
  const canEdit = selectedUserId === user?.id;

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
          
          {/* User Discipline Targets */}
          {disciplineTargets && (
            <Card className="shadow-lg bg-gradient-to-br from-primary/5 via-card to-secondary/5">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-lg font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                  {canEdit ? 'My Discipline Targets & Expectations' : `${selectedUser?.displayName}'s Discipline Targets & Expectations`}
                </CardTitle>
                <p className="text-sm text-muted-foreground">Individual goals and expectations from your imported data</p>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                  {Object.entries(disciplineTargets).filter(([key, value]) => 
                    key !== 'id' && key !== 'userId' && key !== 'communityId' && 
                    key !== 'createdAt' && key !== 'updatedAt' && value
                  ).map(([discipline, target]) => {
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
                    
                    return (
                      <div key={discipline} className="group relative p-3 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-lg border border-border/50 shadow-sm hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        <div className="relative">
                          <div className="font-medium text-xs uppercase tracking-wide text-primary/80 mb-1">{displayName}</div>
                          <div className="text-lg font-bold text-foreground group-hover:text-primary transition-colors duration-200">{String(parsedTarget)}</div>
                          <div className="mt-2 w-full h-0.5 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full w-0 group-hover:w-full transition-all duration-500 delay-100"></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Monthly Tracking Grid */}
          <MonthlyGrid 
            month={selectedMonth}
            year={selectedYear}
            onCellClick={onCellClick}
            canEdit={canEdit}
            selectedUserId={selectedUserId !== user?.id ? selectedUserId || undefined : undefined}
          />

        </div>
      </main>

      <DayStatusModal
        isOpen={dayStatusModalOpen}
        onClose={() => setDayStatusModalOpen(false)}
        discipline={selectedDay?.discipline || ""}
        day={selectedDay?.day || 1}
      />
    </div>
  );
}
