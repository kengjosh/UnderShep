import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, CheckCircle, Target } from "lucide-react";
import MonthlyTargetsModal from "./monthly-targets-modal";
import DisciplineCarousel from "./discipline-carousel";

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

export default function SimplifiedTracking({ month, year, userId, canEdit, userName }: SimplifiedTrackingProps) {
  const [showTargetsModal, setShowTargetsModal] = useState(false);
  
  // Get current date info
  const today = new Date();
  const isCurrentMonth = month === today.getMonth() + 1 && year === today.getFullYear();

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
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Quick Daily Check-in
          </h2>
          <DisciplineCarousel
            mode="checkin"
            month={month}
            year={year}
            userId={userId}
            canEdit={canEdit}
            dailyLog={dailyLog}
            onStatusUpdate={() => {
              // Refresh data after status update
            }}
          />
        </div>
      )}

      {/* 2. Monthly Progress */}
      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          {canEdit ? 'Monthly Progress' : `${userName}'s Monthly Progress`}
        </h2>
        <DisciplineCarousel
          mode="progress"
          month={month}
          year={year}
          userId={userId}
          canEdit={canEdit}
          dailyLog={dailyLog}
        />
      </div>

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
              {/* Monthly Targets */}
              <div>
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