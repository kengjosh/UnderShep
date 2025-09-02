import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CheckCircle, X, Minus, Heart, Clock } from "lucide-react";
import { useCommunityContext } from "@/hooks/use-community-context";

interface MonthlyGridProps {
  month: number;
  year: number;
  onCellClick?: (discipline: string, day: number) => void;
  isLocked?: boolean;
  canEdit?: boolean;
  selectedUserId?: string;
}

const disciplines = [
  { key: "bibleReading", label: "Bible Reading" },
  { key: "fasting", label: "Fasting" },
  { key: "morningIntimacy", label: "Morning Intimacy" },
  { key: "midnightPrayer", label: "Midnight Prayer" },
  { key: "meditation", label: "Meditation" },
  { key: "monthlyRetreat", label: "Monthly Retreat" },
  { key: "prayerWalk", label: "Prayer Walk" },
  { key: "evangelism", label: "Evangelism" },
  { key: "completionOfNewTestament", label: "Completion of New Testament" },
  { key: "silenceHour", label: "Silence Hour" },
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

const statusOptions = [
  { value: "Yes", label: "Yes", color: "bg-green-500 hover:bg-green-600", icon: CheckCircle },
  { value: "Partially", label: "Partial", color: "bg-yellow-500 hover:bg-yellow-600", icon: Minus },
  { value: "No", label: "No", color: "bg-red-500 hover:bg-red-600", icon: X },
  { value: "Sick", label: "Sick", color: "bg-blue-500 hover:bg-blue-600", icon: Heart },
  { value: "FeelingTired", label: "Tired", color: "bg-purple-500 hover:bg-purple-600", icon: Clock },
];

export default function MonthlyGrid({ month, year, onCellClick, isLocked = false, canEdit = true, selectedUserId }: MonthlyGridProps) {
  const [isMobile, setIsMobile] = useState(false);
  const { currentCommunity } = useCommunityContext();

  // Check screen size
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Get daily log for selected user (or current user if no selection) for current community
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: ["/api/communities", currentCommunity?.id, "daily-log", month, year, selectedUserId],
    queryFn: async () => {
      if (!currentCommunity?.id) return null;
      const userIdParam = selectedUserId ? `&userId=${selectedUserId}` : '';
      const res = await apiRequest("GET", `/api/communities/${currentCommunity.id}/daily-log?month=${month}&year=${year}${userIdParam}`);
      return await res.json();
    },
    enabled: !!currentCommunity?.id,
  });

  // Mutation to update daily log for current community
  const updateDailyLogMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!currentCommunity?.id) throw new Error("No community selected");
      const res = await apiRequest("POST", `/api/communities/${currentCommunity.id}/daily-log`, data);
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate all daily log queries for current community
      queryClient.invalidateQueries({ 
        queryKey: ["/api/communities", currentCommunity?.id, "daily-log"], 
        exact: false 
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

  const handleStatusUpdate = async (discipline: string, day: number, status: string) => {
    // Only allow editing if user can edit AND it's their own data (not viewing someone else's)
    if (isLocked || !canEdit || selectedUserId) return;
    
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
          [day]: status,
        },
      },
    };

    updateDailyLogMutation.mutate(updatedLog);
  };

  const handleCellClick = (discipline: string, day: number) => {
    // Only allow editing if user can edit AND it's their own data (not viewing someone else's)
    if (isLocked || !canEdit || selectedUserId) return;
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
      <CardHeader className="pb-3 md:pb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-2 md:space-y-0">
          <CardTitle className="text-base md:text-lg">
            {new Date(year, month - 1).toLocaleDateString('en-US', { 
              month: 'long', 
              year: 'numeric' 
            })} Progress
          </CardTitle>
          <div className="flex items-center space-x-2 md:space-x-4">
            {isLocked && (
              <div className="flex items-center space-x-2 text-red-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span className="text-sm font-medium">Locked</span>
              </div>
            )}
            {!isLocked && canEdit && (
              <Button size="sm" data-testid="button-todays-entry">
                Today's Entry
              </Button>
            )}
          </div>
        </div>
        
        {/* Status Legend - Hidden on mobile */}
        <div className="hidden md:flex flex-wrap gap-2 text-xs">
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
      
      <CardContent className="p-2 md:p-6">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed md:table-auto">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 px-1 md:p-2 font-medium w-24 md:min-w-[140px] text-xs md:text-sm">Discipline</th>
                {days.map((day) => (
                  <th key={day} className="text-center p-1 font-medium text-xs md:text-sm w-8 md:w-12">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {disciplines.map((discipline) => (
                <tr key={discipline.key} className="border-b border-border/20">
                  <td className="py-2 px-1 md:p-2 font-medium text-xs md:text-sm">{discipline.label}</td>
                  {days.map((day) => {
                    const status = getDayStatus(discipline.key, day);
                    const statusClass = statusClasses[status as keyof typeof statusClasses];
                    const statusLabel = statusLabels[status as keyof typeof statusLabels];
                    
                    return (
                      <td key={day} className="text-center p-0.5 md:p-1">
                        {isLocked || !canEdit || selectedUserId ? (
                          <div
                            className={`w-6 h-6 md:w-8 md:h-8 mx-auto rounded border cursor-not-allowed opacity-60 ${statusClass} flex items-center justify-center font-semibold text-xs md:text-sm`}
                            data-testid={`cell-${discipline.key}-${day}`}
                            title={`${discipline.label} - Day ${day}: ${status}`}
                          >
                            {statusLabel}
                          </div>
                        ) : (
                          <Popover>
                            <PopoverTrigger asChild>
                              <div
                                className={`w-6 h-6 md:w-8 md:h-8 mx-auto rounded border cursor-pointer ${statusClass} flex items-center justify-center font-semibold text-xs md:text-sm transition-all hover:scale-105 active:scale-95`}
                                data-testid={`cell-${discipline.key}-${day}`}
                                title={`${discipline.label} - Day ${day}: ${status}`}
                              >
                                {statusLabel}
                              </div>
                            </PopoverTrigger>
                            <PopoverContent className="w-60 p-2" align="center">
                              <div className="text-sm font-medium mb-3 text-center">
                                {discipline.label} - Day {day}
                              </div>
                              <div className="grid grid-cols-1 gap-2">
                                {statusOptions.map((option) => {
                                  const IconComponent = option.icon;
                                  return (
                                    <Button
                                      key={option.value}
                                      variant="outline"
                                      size="sm"
                                      className={`${option.color} text-white border-0 justify-start space-x-2 h-10 transition-all hover:shadow-md`}
                                      onClick={() => handleStatusUpdate(discipline.key, day, option.value)}
                                      data-testid={`status-${option.value}-${discipline.key}-${day}`}
                                    >
                                      <IconComponent className="w-4 h-4" />
                                      <span>{option.label}</span>
                                      {status === option.value && (
                                        <span className="ml-auto text-xs opacity-80">✓</span>
                                      )}
                                    </Button>
                                  );
                                })}
                              </div>
                            </PopoverContent>
                          </Popover>
                        )}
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
