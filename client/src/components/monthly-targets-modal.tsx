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
  // Get current user data
  const { data: user } = useQuery<any>({
    queryKey: ["/api/user"],
  });

  // Get user memberships to check if current user is admin
  const { data: memberships } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
  });
  
  // Check if current user is admin
  const currentMembership = memberships?.find((m: any) => m.communityId === 'default');
  const userRoles = currentMembership?.roles || [];
  const isAdmin = userRoles.some((role: string) => ['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator'].includes(role));
  
  // Check if admin is editing their own targets or someone else's
  const isEditingOwnTargets = userId === user?.id;
  
  // Only allow admins to access this modal
  if (!isAdmin) {
    return null;
  }
  const [targets, setTargets] = useState({
    bibleReading: "",
    fasting: "",
    morningIntimacy: "",
    midnightPrayer: "",
    meditation: "",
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

  // Helper function to parse targets (handles both JSON and plain string formats)
  const parseTarget = (target: string | null) => {
    if (!target) return "";
    try {
      const parsed = JSON.parse(target);
      if (typeof parsed === 'object' && parsed.target) {
        return parsed.target;
      }
      return target;
    } catch (e) {
      return target;
    }
  };

  // Pre-populate form with current values when modal opens
  useEffect(() => {
    if (currentTargets && isOpen) {
      const targets = currentTargets as any; // Type assertion for discipline targets
      setTargets({
        bibleReading: parseTarget(targets.bibleReading),
        fasting: parseTarget(targets.fasting),
        morningIntimacy: parseTarget(targets.morningIntimacy),
        midnightPrayer: parseTarget(targets.midnightPrayer),
        meditation: parseTarget(targets.meditation),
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
      // Invalidate discipline targets with a small delay to prevent flickering
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "discipline-targets"] });
      }, 100);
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
            Edit Discipline Targets & Goals (Admin Only)
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Discipline Targets */}
          <Card>
            <CardContent className="p-4 space-y-4">
              <h4 className="font-medium">Discipline Targets & Expectations</h4>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-blue-500" />
                    <Label htmlFor="bible-reading">Bible Reading</Label>
                  </div>
                  <Input
                    id="bible-reading"
                    value={targets.bibleReading}
                    onChange={(e) => setTargets(prev => ({ ...prev, bibleReading: e.target.value }))}
                    placeholder="e.g., 4 Chapters"
                    className="w-32"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-orange-500" />
                    <Label htmlFor="fasting">Fasting</Label>
                  </div>
                  <Input
                    id="fasting"
                    value={targets.fasting}
                    onChange={(e) => setTargets(prev => ({ ...prev, fasting: e.target.value }))}
                    placeholder="e.g., 2 Per Week"
                    className="w-32"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-pink-500" />
                    <Label htmlFor="morning-intimacy">Morning Intimacy</Label>
                  </div>
                  <Input
                    id="morning-intimacy"
                    value={targets.morningIntimacy}
                    onChange={(e) => setTargets(prev => ({ ...prev, morningIntimacy: e.target.value }))}
                    placeholder="e.g., 60mins"
                    className="w-32"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-purple-500" />
                    <Label htmlFor="midnight-prayer">Midnight Prayer</Label>
                  </div>
                  <Input
                    id="midnight-prayer"
                    value={targets.midnightPrayer}
                    onChange={(e) => setTargets(prev => ({ ...prev, midnightPrayer: e.target.value }))}
                    placeholder="e.g., 30mins"
                    className="w-32"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-green-500" />
                    <Label htmlFor="meditation">Meditation</Label>
                  </div>
                  <Input
                    id="meditation"
                    value={targets.meditation}
                    onChange={(e) => setTargets(prev => ({ ...prev, meditation: e.target.value }))}
                    placeholder="e.g., 30mins"
                    className="w-32"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Completion Goals - Only show when admin is editing their own targets */}
          {isEditingOwnTargets && (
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
          )}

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