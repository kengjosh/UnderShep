import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface MonthlyGridProps {
  month: number;
  year: number;
  onCellClick?: (discipline: string, day: number) => void;
  isLocked?: boolean;
  canEdit?: boolean;
}

const disciplines = [
  { key: "bibleReading", label: "Bible Reading" },
  { key: "morningIntimacy", label: "Morning Intimacy" },
  { key: "midnightPrayer", label: "Midnight Prayer" },
  { key: "fasting", label: "Fasting" },
  { key: "meditation", label: "Meditation" },
];

const statusClasses = {
  Yes: "status-yes",
  No: "status-no", 
  Partially: "status-partially",
  Sick: "status-sick",
  FeelingTired: "status-tired",
  Blank: "status-blank",
};

const statusLabels = {
  Yes: "Y",
  No: "N",
  Partially: "P", 
  Sick: "S",
  FeelingTired: "T",
  Blank: "-",
};

export default function MonthlyGrid({ month, year, onCellClick, isLocked = false, canEdit = true }: MonthlyGridProps) {
  // Get current user's daily log
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: ["/api/communities/default/daily-log", month, year],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/communities/default/daily-log?month=${month}&year=${year}`);
      return await res.json();
    },
  });

  // Mutation to update daily log
  const updateDailyLogMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/communities/default/daily-log", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/communities/default/daily-log", { month, year }] 
      });
    },
  });

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getDayStatus = (discipline: string, day: number) => {
    if (!dailyLog) return "Blank";
    
    // Type guard to check if dailyLog has dayStatus property
    const logWithStatus = dailyLog as { dayStatus?: { [key: string]: { [key: number]: string } } };
    if (!logWithStatus.dayStatus) return "Blank";
    
    const disciplineStatus = logWithStatus.dayStatus[discipline];
    if (!disciplineStatus) return "Blank";
    
    return disciplineStatus[day] || "Blank";
  };

  const handleCellClick = (discipline: string, day: number) => {
    if (isLocked || !canEdit) return;
    if (onCellClick) {
      onCellClick(discipline, day);
    }
  };

  const daysInMonth = getDaysInMonth(month, year);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Loading tracking data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>
            {new Date(year, month - 1).toLocaleDateString('en-US', { 
              month: 'long', 
              year: 'numeric' 
            })} Progress
          </CardTitle>
          <div className="flex items-center space-x-4">
            {isLocked && (
              <div className="flex items-center space-x-2 text-red-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span className="text-sm font-medium">Sheet Locked</span>
              </div>
            )}
            {!isLocked && canEdit && (
              <Button data-testid="button-todays-entry">
                Today's Entry
              </Button>
            )}
          </div>
        </div>
        
        {/* Status Legend */}
        <div className="grid grid-cols-3 md:flex md:flex-wrap gap-2 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Yes</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span>Partially</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>No</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>Sick</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            <span>Tired</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
            <span>Blank</span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-2 md:p-4">
        <div className="overflow-x-auto -mx-2 md:mx-0">
          <div className="min-w-fit">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium min-w-[120px] md:min-w-[140px] sticky left-0 bg-background">Discipline</th>
                  {days.map((day) => (
                    <th key={day} className="text-center p-1 font-medium w-10 md:w-12">
                      <div className="text-xs md:text-sm">{day}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {disciplines.map((discipline) => (
                  <tr key={discipline.key} className="border-b border-border/20 hover:bg-muted/20">
                    <td className="p-2 font-medium text-xs md:text-sm sticky left-0 bg-background">{discipline.label}</td>
                    {days.map((day) => {
                      const status = getDayStatus(discipline.key, day);
                      const statusClass = statusClasses[status as keyof typeof statusClasses];
                      const statusLabel = statusLabels[status as keyof typeof statusLabels];
                      
                      return (
                        <td key={day} className="text-center p-1">
                          <div
                            className={`grid-cell mx-auto rounded border ${isLocked || !canEdit ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${statusClass} transition-all`}
                            onClick={() => handleCellClick(discipline.key, day)}
                            data-testid={`cell-${discipline.key}-${day}`}
                            title={`${discipline.label} - Day ${day}: ${status}`}
                          >
                            {statusLabel}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
