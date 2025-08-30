import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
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
  const isMobile = useIsMobile();

  // Get current user data
  const { data: user } = useQuery({
    queryKey: ["/api/user"],
  });

  // Get community members
  const { data: communityMembers } = useQuery({
    queryKey: ["/api/communities/default/members"],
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

  const years = [
    { value: 2024, label: "2024" },
    { value: 2023, label: "2023" },
    { value: 2022, label: "2022" },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      {/* Mobile Navigation */}
      {isMobile && <MobileNav />}
      
      {/* Desktop Sidebar */}
      {!isMobile && <Sidebar />}
      
      <main className="flex-1 flex flex-col overflow-hidden">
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
                    ))}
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
          {/* Monthly Tracking Grid */}
          <MonthlyGrid 
            month={selectedMonth}
            year={selectedYear}
            onCellClick={onCellClick}
            canEdit={canEdit}
            selectedUserId={selectedUserId !== user?.id ? selectedUserId : undefined}
          />

          {/* Monthly Summary */}
          <Card>
            <CardHeader>
              <CardTitle>
                {months.find(m => m.value === selectedMonth)?.label} {selectedYear} Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { discipline: "Bible Reading", completed: 26, total: 31, percentage: 84 },
                  { discipline: "Morning Intimacy", completed: 24, total: 31, percentage: 77 },
                  { discipline: "Midnight Prayer", completed: 22, total: 31, percentage: 71 },
                  { discipline: "Fasting", completed: 18, total: 31, percentage: 58 },
                  { discipline: "Meditation", completed: 29, total: 31, percentage: 94 },
                ].map((item, index) => (
                  <div key={index} className="text-center p-4 bg-muted rounded-lg">
                    <h3 className="font-medium text-sm mb-2">{item.discipline}</h3>
                    <div className="text-2xl font-bold text-primary mb-1">
                      {item.completed}/{item.total}
                    </div>
                    <div className="text-sm text-muted-foreground mb-2">
                      {item.percentage}% complete
                    </div>
                    <div className="w-full bg-background rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Streak Information */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Current Streaks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { discipline: "Bible Reading", streak: 12 },
                    { discipline: "Meditation", streak: 8 },
                    { discipline: "Morning Intimacy", streak: 5 },
                  ].map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{item.discipline}</span>
                      <span className="font-bold text-primary">{item.streak} days</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Best Streaks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { discipline: "Meditation", streak: 45 },
                    { discipline: "Bible Reading", streak: 28 },
                    { discipline: "Morning Intimacy", streak: 21 },
                  ].map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{item.discipline}</span>
                      <span className="font-bold text-green-600">{item.streak} days</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">This Week</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { discipline: "Bible Reading", completed: 6, total: 7 },
                    { discipline: "Meditation", completed: 7, total: 7 },
                    { discipline: "Fasting", completed: 2, total: 3 },
                  ].map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{item.discipline}</span>
                      <span className="font-bold">{item.completed}/{item.total}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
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
