import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCommunityContext } from "@/hooks/use-community-context";

interface DayStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  discipline: string;
  day: number;
}

const statusOptions = [
  { value: "Yes", label: "Yes - Completed", color: "bg-green-500" },
  { value: "Partially", label: "Partially - Some progress", color: "bg-yellow-500" },
  { value: "No", label: "No - Missed", color: "bg-red-500" },
  { value: "Sick", label: "Sick - Health reasons", color: "bg-blue-500" },
  { value: "FeelingTired", label: "Feeling Tired", color: "bg-purple-500" },
];

export default function DayStatusModal({ isOpen, onClose, discipline, day }: DayStatusModalProps) {
  const { currentCommunity } = useCommunityContext();
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      // Get existing daily log to merge with current data
      if (!currentCommunity?.id) throw new Error("No community selected");
      const existingRes = await apiRequest("GET", `/api/communities/${currentCommunity.id}/daily-log?month=${currentMonth}&year=${currentYear}`);
      const existingLog = await existingRes.json();
      
      // Merge new status with existing dayStatus data
      const currentDayStatus = existingLog?.dayStatus || {};
      const disciplineStatus = currentDayStatus[discipline] || {};
      
      const updatedLog = {
        communityId: currentCommunity.id,
        month: currentMonth,
        year: currentYear,
        entries: existingLog?.entries || {},
        dayStatus: {
          ...currentDayStatus,
          [discipline]: {
            ...disciplineStatus,
            [day]: status
          }
        }
      };

      const res = await apiRequest("POST", `/api/communities/${currentCommunity.id}/daily-log`, updatedLog);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/communities", currentCommunity?.id, "daily-log", currentMonth, currentYear] 
      });
      onClose();
    },
  });

  const handleStatusSelect = (status: string) => {
    updateStatusMutation.mutate(status);
  };

  const disciplineLabels: { [key: string]: string } = {
    bibleReading: "Bible Reading",
    morningIntimacy: "Morning Intimacy", 
    midnightPrayer: "Midnight Prayer",
    fasting: "Fasting",
    meditation: "Meditation",
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Update Status</DialogTitle>
        </DialogHeader>
        
        <div>
          <p className="text-sm text-muted-foreground mb-4">
            {disciplineLabels[discipline] || discipline} - Day {day}
          </p>
          
          <div className="space-y-2">
            {statusOptions.map((option) => (
              <Button
                key={option.value}
                variant="outline"
                className="w-full justify-start p-3 h-auto"
                onClick={() => handleStatusSelect(option.value)}
                disabled={updateStatusMutation.isPending}
                data-testid={`status-option-${option.value.toLowerCase()}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 rounded-full ${option.color}`}></div>
                  <span>{option.label}</span>
                </div>
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
