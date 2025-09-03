import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import DisciplineCarousel from "./discipline-carousel";
import { useCommunityContext } from "@/hooks/use-community-context";

interface SimplifiedTrackingProps {
  month: number;
  year: number;
  userId: string;
  canEdit: boolean;
  userName?: string;
}

export default function SimplifiedTracking({ month, year, userId, canEdit }: SimplifiedTrackingProps) {
  const { currentCommunity } = useCommunityContext();
  
  // Get current date info
  const today = new Date();
  const isCurrentMonth = month === today.getMonth() + 1 && year === today.getFullYear();

  // Get daily log data
  const { data: dailyLog, isLoading } = useQuery({
    queryKey: ["/api/communities", currentCommunity?.id, "daily-log", month, year, userId],
    queryFn: async () => {
      if (!currentCommunity?.id) return null;
      const userIdParam = userId ? `&userId=${userId}` : '';
      const res = await apiRequest("GET", `/api/communities/${currentCommunity.id}/daily-log?month=${month}&year=${year}${userIdParam}`);
      return await res.json();
    },
    enabled: !!currentCommunity?.id,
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
      {/* Quick Daily Check-in - Only shown for current month when user can edit */}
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
    </div>
  );
}