import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle, X, Minus, Heart, Clock } from "lucide-react";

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

  // Get daily log data
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: ["/api/communities/default/daily-log", month, year, userId],
    queryFn: async () => {
      const userIdParam = userId ? `&userId=${userId}` : '';
      const res = await apiRequest("GET", `/api/communities/default/daily-log?month=${month}&year=${year}${userIdParam}`);
      return await res.json();
    },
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
      {/* Quick Status Update Panel */}
      {canEdit && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Quick Daily Update
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {dailyDisciplines.map((discipline) => (
                <Button
                  key={discipline.key}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedDiscipline(discipline.key);
                    setSelectedDay(new Date().getDate());
                  }}
                  className="h-16 flex flex-col items-center justify-center"
                  data-testid={`quick-update-${discipline.key}`}
                >
                  <span className="text-lg mb-1">{discipline.icon}</span>
                  <span className="text-xs text-center">{discipline.label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Monthly Grid */}
      <Card>
        <CardHeader>
          <CardTitle>
            {canEdit ? 'My Monthly Progress' : `${userName}'s Monthly Progress`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="text-left p-2 font-medium text-sm">Discipline</th>
                  {days.map(day => (
                    <th key={day} className="text-center p-1 w-8 text-xs font-medium">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dailyDisciplines.map((discipline) => (
                  <tr key={discipline.key} className="border-t">
                    <td className="p-2 font-medium text-sm">
                      <div className="flex items-center gap-2">
                        <span>{discipline.icon}</span>
                        {discipline.label}
                      </div>
                    </td>
                    {days.map(day => {
                      const status = getDayStatus(discipline.key, day);
                      const isToday = day === new Date().getDate() && month === new Date().getMonth() + 1 && year === new Date().getFullYear();
                      
                      return (
                        <td key={day} className="p-1">
                          <button
                            className={`w-6 h-6 rounded text-xs font-bold text-white ${getStatusColor(status)} ${
                              canEdit ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'
                            } ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''}`}
                            onClick={() => canEdit && setSelectedDiscipline(discipline.key) && setSelectedDay(day)}
                            disabled={!canEdit}
                            title={`${discipline.label} - Day ${day}: ${status}`}
                            data-testid={`cell-${discipline.key}-${day}`}
                          >
                            {getStatusLabel(status)}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick Status Selection */}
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
    </div>
  );
}