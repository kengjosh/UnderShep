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

export default function MonthlyGrid({ month, year, onCellClick }: MonthlyGridProps) {
  // Get current user's daily log
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: ["/api/communities/default/daily-log", { month, year }],
  });

  // Mutation to update daily log
  const updateDailyLogMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/communities/default/daily-log", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/communities/default/daily-log"] 
      });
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

  const handleCellClick = (discipline: string, day: number) => {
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
            <Button data-testid="button-todays-entry">
              Today's Entry
            </Button>
          </div>
        </div>
        
        {/* Status Legend */}
        <div className="flex flex-wrap gap-2 text-xs">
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
      
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-2 font-medium min-w-[140px]">Discipline</th>
                {days.map((day) => (
                  <th key={day} className="text-center p-1 font-medium grid-cell">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {disciplines.map((discipline) => (
                <tr key={discipline.key} className="border-b border-border/50 hover:bg-muted/50">
                  <td className="p-2 font-medium">{discipline.label}</td>
                  {days.map((day) => {
                    const status = getDayStatus(discipline.key, day);
                    const statusClass = statusClasses[status as keyof typeof statusClasses];
                    const statusLabel = statusLabels[status as keyof typeof statusLabels];
                    
                    return (
                      <td key={day} className="text-center p-1">
                        <div
                          className={`grid-cell mx-auto rounded border cursor-pointer ${statusClass} hover:opacity-80 transition-opacity`}
                          onClick={() => handleCellClick(discipline.key, day)}
                          data-testid={`cell-${discipline.key}-${day}`}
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
      </CardContent>
    </Card>
  );
}
