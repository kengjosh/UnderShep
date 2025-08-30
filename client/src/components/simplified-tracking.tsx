import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, CheckCircle, X, Minus, Heart, Clock, Target } from "lucide-react";
import MonthlyTargetsModal from "./monthly-targets-modal";

interface SimplifiedTrackingProps {
  month: number;
  year: number;
  userId: string;
  canEdit: boolean;
  userName?: string;
}

const dailyDisciplines = [
  { key: "bibleReading", label: "Bible Reading", icon: "📖" },
  { key: "fasting", label: "Fasting", icon: "⏰" },
  { key: "morningIntimacy", label: "Morning Intimacy", icon: "🌅" },
  { key: "midnightPrayer", label: "Midnight Prayer", icon: "🌙" },
  { key: "meditation", label: "Meditation", icon: "🧘" },
];

const statusOptions = [
  { value: "Yes", label: "Yes", color: "bg-green-500", icon: CheckCircle },
  { value: "Partially", label: "Partial", color: "bg-yellow-500", icon: Minus },
  { value: "No", label: "No", color: "bg-red-500", icon: X },
  { value: "Sick", label: "Sick", color: "bg-blue-500", icon: Heart },
  { value: "FeelingTired", label: "Tired", color: "bg-purple-500", icon: Clock },
];

export default function SimplifiedTracking({ month, year, userId, canEdit, userName }: SimplifiedTrackingProps) {
  const [selectedDiscipline, setSelectedDiscipline] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showTargetsModal, setShowTargetsModal] = useState(false);
  
  // Get current date info
  const today = new Date();
  const isCurrentMonth = month === today.getMonth() + 1 && year === today.getFullYear();
  const todayDate = today.getDate();

  // Get daily log data
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: ["/api/communities/default/daily-log", month, year, userId],
    queryFn: async () => {
      const userIdParam = userId ? `&userId=${userId}` : '';
      const res = await apiRequest("GET", `/api/communities/default/daily-log?month=${month}&year=${year}${userIdParam}`);
      return await res.json();
    },
  });

  // Get user discipline targets
  const { data: disciplineTargets } = useQuery({
    queryKey: ["/api/users", userId, "discipline-targets"],
    enabled: !!userId
  });

  // Update day status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ discipline, day, status }: { discipline: string; day: number; status: string }) => {
      const currentDayStatus = dailyLog?.dayStatus || {};
      const disciplineStatus = currentDayStatus[discipline] || {};
      
      const updatedLog = {
        communityId: "default",
        month,
        year,
        entries: dailyLog?.entries || {},
        dayStatus: {
          ...currentDayStatus,
          [discipline]: {
            ...disciplineStatus,
            [day]: status
          }
        }
      };

      const res = await apiRequest("POST", "/api/communities/default/daily-log", updatedLog);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities/default/daily-log", month, year, userId] });
    },
  });

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfMonth = () => {
    // Get the day of week for the first day of the month (0 = Sunday, 1 = Monday, etc.)
    return new Date(year, month - 1, 1).getDay();
  };

  const getDayStatus = (discipline: string, day: number) => {
    if (!dailyLog?.dayStatus) return "Blank";
    const disciplineStatus = dailyLog.dayStatus[discipline];
    if (!disciplineStatus) return "Blank";
    return disciplineStatus[day] || "Blank";
  };

  const getStatusColor = (status: string) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option?.color || "bg-gray-200";
  };

  const getStatusLabel = (status: string) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option?.label || "-";
  };

  const daysInMonth = getDaysInMonth(month, year);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tracking data...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Quick Daily Check-in */}
      {canEdit && isCurrentMonth && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Quick Daily Check-in
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <div className="text-lg font-medium">
                {today.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
              
              {!selectedDiscipline ? (
                <div>
                  <p className="text-sm text-muted-foreground mb-3">Select a discipline to update:</p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {dailyDisciplines.map((discipline) => (
                      <Button
                        key={discipline.key}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedDiscipline(discipline.key);
                          setSelectedDay(todayDate);
                        }}
                        className="h-12 flex flex-col items-center justify-center"
                        data-testid={`checkin-${discipline.key}`}
                      >
                        <span className="text-sm mb-1">{discipline.icon}</span>
                        <span className="text-xs">{discipline.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm text-muted-foreground mb-3">
                    How did you do with {dailyDisciplines.find(d => d.key === selectedDiscipline)?.label} today?
                  </p>
                  <div className="flex gap-2 flex-wrap justify-center">
                    {statusOptions.map((option) => (
                      <Button
                        key={option.value}
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (selectedDay !== null) {
                            updateStatusMutation.mutate({
                              discipline: selectedDiscipline,
                              day: selectedDay,
                              status: option.value
                            });
                          }
                          setSelectedDiscipline(null);
                          setSelectedDay(null);
                        }}
                        disabled={updateStatusMutation.isPending}
                        className="flex items-center gap-2"
                        data-testid={`checkin-status-${option.value.toLowerCase()}`}
                      >
                        <div className={`w-3 h-3 rounded-full ${option.color}`}></div>
                        {option.label}
                      </Button>
                    ))}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedDiscipline(null)}
                    className="mt-2"
                  >
                    Back to disciplines
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 2. Monthly Progress - Calendar Only View */}
      <Card>
        <CardHeader>
          <CardTitle>
            {canEdit ? 'Monthly Progress' : `${userName}'s Monthly Progress`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Discipline Selector for Calendar View */}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">View discipline:</span>
              <Select value={selectedDiscipline || ""} onValueChange={setSelectedDiscipline}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select discipline" />
                </SelectTrigger>
                <SelectContent>
                  {dailyDisciplines.map((discipline) => (
                    <SelectItem key={discipline.key} value={discipline.key}>
                      <div className="flex items-center gap-2">
                        <span>{discipline.icon}</span>
                        {discipline.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Calendar Grid */}
            {selectedDiscipline && (
              <div className="grid grid-cols-7 gap-1">
                {/* Day headers */}
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                  <div key={index} className="text-center text-xs font-medium p-2 text-muted-foreground">
                    {day}
                  </div>
                ))}
                
                {/* Empty cells for proper calendar alignment */}
                {Array.from({ length: getFirstDayOfMonth() }, (_, i) => (
                  <div key={`empty-${i}`} className="aspect-square"></div>
                ))}
                
                {/* Calendar days */}
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                  const status = getDayStatus(selectedDiscipline, day);
                  const isToday = day === todayDate && isCurrentMonth;
                  
                  return (
                    <button
                      key={day}
                      className={`aspect-square rounded text-xs font-bold text-white ${getStatusColor(status)} ${
                        canEdit ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'
                      } ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''} flex items-center justify-center`}
                      onClick={() => canEdit && setSelectedDay(day)}
                      disabled={!canEdit}
                      title={`Day ${day}: ${status}`}
                      data-testid={`calendar-day-${day}`}
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-xs">{day}</span>
                        <span className="text-xs">{getStatusLabel(status)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 3. Update Monthly Plan */}
      {canEdit && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Update Monthly Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Quick Discipline Update */}
              <div>
                <h4 className="text-sm font-medium mb-3">Quick Discipline Update</h4>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {dailyDisciplines.map((discipline) => (
                    <Button
                      key={discipline.key}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedDiscipline(discipline.key);
                        setSelectedDay(null); // Let user select day
                      }}
                      className="h-12 flex flex-col items-center justify-center"
                      data-testid={`plan-update-${discipline.key}`}
                    >
                      <span className="text-sm mb-1">{discipline.icon}</span>
                      <span className="text-xs text-center">{discipline.label}</span>
                    </Button>
                  ))}
                </div>
              </div>
              
              {/* Monthly Targets */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium">Monthly Targets</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowTargetsModal(true)}
                    data-testid="update-targets"
                  >
                    Update Targets
                  </Button>
                </div>
                
                {disciplineTargets && Object.keys(disciplineTargets).length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {Object.entries(disciplineTargets).map(([discipline, target]: [string, any]) => {
                      const disciplineInfo = dailyDisciplines.find(d => d.key === discipline);
                      return (
                        <div key={discipline} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                          <div className="flex items-center gap-2">
                            <span>{disciplineInfo?.icon}</span>
                            <span className="text-sm">{disciplineInfo?.label}</span>
                          </div>
                          <Badge variant="secondary">{target.target} {target.unit}</Badge>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No monthly targets set yet.</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status Selection Modal */}
      {canEdit && selectedDiscipline && selectedDay && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              Update {dailyDisciplines.find(d => d.key === selectedDiscipline)?.label} - Day {selectedDay}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 flex-wrap">
              {statusOptions.map((option) => (
                <Button
                  key={option.value}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    updateStatusMutation.mutate({
                      discipline: selectedDiscipline,
                      day: selectedDay,
                      status: option.value
                    });
                    setSelectedDiscipline(null);
                    setSelectedDay(null);
                  }}
                  disabled={updateStatusMutation.isPending}
                  className="flex items-center gap-2"
                  data-testid={`status-${option.value.toLowerCase()}`}
                >
                  <div className={`w-3 h-3 rounded-full ${option.color}`}></div>
                  {option.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Monthly Targets Modal */}
      <MonthlyTargetsModal
        isOpen={showTargetsModal}
        onClose={() => setShowTargetsModal(false)}
        userId={userId}
        month={month}
        year={year}
      />
    </div>
  );
}