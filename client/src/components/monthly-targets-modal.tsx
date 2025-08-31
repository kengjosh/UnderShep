import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Target, Timer, BookOpen, Mountain, Footprints, UserCheck, VolumeX } from "lucide-react";

interface MonthlyTargetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  month: number;
  year: number;
  userId: string;
}

export default function MonthlyTargetsModal({ isOpen, onClose, month, year, userId }: MonthlyTargetsModalProps) {
  const [targets, setTargets] = useState({
    prayerMinutesTarget: 45,
    monthlyRetreat: false,
    prayerWalk: false,
    evangelism: false,
    completionOfNewTestament: false,
    silenceHour: false,
  });

  // Load current discipline targets
  const { data: currentTargets } = useQuery({
    queryKey: ["/api/users", userId, "discipline-targets"],
    enabled: isOpen && !!userId
  });

  // Pre-populate form with current values when modal opens
  useEffect(() => {
    if (currentTargets && isOpen) {
      const targets = currentTargets as any; // Type assertion for discipline targets
      setTargets({
        prayerMinutesTarget: targets.morningIntimacy ? parseInt(targets.morningIntimacy.replace('mins', '')) || 45 : 45,
        monthlyRetreat: targets.monthlyRetreat === 'Yes',
        prayerWalk: targets.prayerWalk === 'Yes',
        evangelism: targets.evangelism === 'Yes', 
        completionOfNewTestament: targets.completionOfNewTestament === 'Yes',
        silenceHour: targets.silenceHour === 'Yes',
      });
    }
  }, [currentTargets, isOpen]);

  const updateTargetsMutation = useMutation({
    mutationFn: async (data: typeof targets) => {
      const res = await apiRequest("POST", "/api/users/monthly-targets", {
        ...data,
        month,
        year,
        userId
      });
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate discipline targets so they refresh in the "My Discipline Targets & Expectations" section
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "discipline-targets"] });
      onClose();
    },
  });

  const monthNames = ["", "January", "February", "March", "April", "May", "June", 
                      "July", "August", "September", "October", "November", "December"];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Set Monthly Targets - {monthNames[month]} {year}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Numeric Target */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Timer className="h-4 w-4 text-blue-500" />
                  <Label htmlFor="prayer-minutes">Daily Prayer Target (minutes)</Label>
                </div>
                <Input
                  id="prayer-minutes"
                  type="number"
                  value={targets.prayerMinutesTarget}
                  onChange={(e) => setTargets(prev => ({ ...prev, prayerMinutesTarget: parseInt(e.target.value) || 0 }))}
                  className="w-20"
                  min="0"
                  max="180"
                />
              </div>
            </CardContent>
          </Card>

          {/* Monthly Completion Goals */}
          <Card>
            <CardContent className="p-4 space-y-4">
              <h4 className="font-medium">Monthly Completion Goals</h4>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mountain className="h-4 w-4 text-purple-500" />
                    <Label>1 Day Retreat</Label>
                  </div>
                  <Switch
                    checked={targets.monthlyRetreat}
                    onCheckedChange={(checked) => setTargets(prev => ({ ...prev, monthlyRetreat: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Footprints className="h-4 w-4 text-green-500" />
                    <Label>Prayer Walk</Label>
                  </div>
                  <Switch
                    checked={targets.prayerWalk}
                    onCheckedChange={(checked) => setTargets(prev => ({ ...prev, prayerWalk: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-pink-500" />
                    <Label>Evangelism</Label>
                  </div>
                  <Switch
                    checked={targets.evangelism}
                    onCheckedChange={(checked) => setTargets(prev => ({ ...prev, evangelism: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-blue-500" />
                    <Label>Complete New Testament</Label>
                  </div>
                  <Switch
                    checked={targets.completionOfNewTestament}
                    onCheckedChange={(checked) => setTargets(prev => ({ ...prev, completionOfNewTestament: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <VolumeX className="h-4 w-4 text-gray-500" />
                    <Label>1 Hour Silence</Label>
                  </div>
                  <Switch
                    checked={targets.silenceHour}
                    onCheckedChange={(checked) => setTargets(prev => ({ ...prev, silenceHour: checked }))}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={() => updateTargetsMutation.mutate(targets)}
              disabled={updateTargetsMutation.isPending}
              className="flex-1"
            >
              {updateTargetsMutation.isPending ? "Saving..." : "Save Targets"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}