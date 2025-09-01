import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Mountain, Footprints, UserCheck, BookOpen, VolumeX, CheckCircle2 } from "lucide-react";

interface MonthlyCompletionGoalsProps {
  month: number;
  year: number;
  userId: string;
  canEdit: boolean;
}

export default function MonthlyCompletionGoals({ month, year, userId, canEdit }: MonthlyCompletionGoalsProps) {
  const [goals, setGoals] = useState({
    monthlyRetreat: false,
    prayerWalk: false,
    evangelism: false,
    completionOfNewTestament: false,
    silenceHour: false,
  });

  // Load current discipline targets to get completion goals
  const { data: currentTargets } = useQuery({
    queryKey: ["/api/users", userId, "discipline-targets"],
    enabled: !!userId
  });

  // Pre-populate form with current values
  useEffect(() => {
    if (currentTargets) {
      const targets = currentTargets as any;
      setGoals({
        monthlyRetreat: targets.monthlyRetreat === 'Yes',
        prayerWalk: targets.prayerWalk === 'Yes',
        evangelism: targets.evangelism === 'Yes',
        completionOfNewTestament: targets.completionOfNewTestament === 'Yes',
        silenceHour: targets.silenceHour === 'Yes',
      });
    }
  }, [currentTargets]);

  const updateGoalsMutation = useMutation({
    mutationFn: async (data: typeof goals) => {
      const res = await apiRequest("POST", "/api/users/monthly-completion-goals", {
        ...data,
        month,
        year,
        userId
      });
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate discipline targets to refresh data
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "discipline-targets"] });
      }, 100);
    },
  });

  const handleGoalChange = (goalKey: keyof typeof goals, checked: boolean) => {
    if (!canEdit) return;
    
    const newGoals = { ...goals, [goalKey]: checked };
    setGoals(newGoals);
    updateGoalsMutation.mutate(newGoals);
  };

  const monthNames = ["", "January", "February", "March", "April", "May", "June", 
                      "July", "August", "September", "October", "November", "December"];

  const completionGoalsConfig = [
    {
      key: 'monthlyRetreat' as keyof typeof goals,
      label: '1 Day Retreat',
      icon: Mountain,
      color: 'text-purple-500'
    },
    {
      key: 'prayerWalk' as keyof typeof goals,
      label: 'Prayer Walk',
      icon: Footprints,
      color: 'text-green-500'
    },
    {
      key: 'evangelism' as keyof typeof goals,
      label: 'Evangelism',
      icon: UserCheck,
      color: 'text-pink-500'
    },
    {
      key: 'completionOfNewTestament' as keyof typeof goals,
      label: 'Complete New Testament',
      icon: BookOpen,
      color: 'text-blue-500'
    },
    {
      key: 'silenceHour' as keyof typeof goals,
      label: '1 Hour Silence',
      icon: VolumeX,
      color: 'text-gray-500'
    }
  ];

  return (
    <Card className="border-0 shadow-xl bg-gradient-to-br from-secondary/5 via-card to-primary/5 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          <CheckCircle2 className="w-6 h-6 mr-3 text-primary" />
          Monthly Completion Goals - {monthNames[month]} {year}
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          {canEdit ? 'Track your monthly spiritual milestones' : 'View monthly completion status'}
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          {completionGoalsConfig.map(({ key, label, icon: Icon, color }) => (
            <div 
              key={key}
              className={`flex items-center justify-between p-3 rounded-lg border border-border/50 transition-all duration-200 ${
                goals[key] 
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200 dark:border-green-800' 
                  : 'bg-muted/50 hover:bg-muted/70'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${goals[key] ? 'bg-green-100 dark:bg-green-900' : 'bg-muted'}`}>
                  <Icon className={`h-4 w-4 ${goals[key] ? 'text-green-600 dark:text-green-400' : color}`} />
                </div>
                <div>
                  <Label className={`font-medium ${goals[key] ? 'text-green-800 dark:text-green-200' : ''}`}>
                    {label}
                  </Label>
                  {goals[key] && (
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                      ✓ Completed this month
                    </p>
                  )}
                </div>
              </div>
              
              <Switch
                checked={goals[key]}
                onCheckedChange={(checked) => handleGoalChange(key, checked)}
                disabled={!canEdit || updateGoalsMutation.isPending}
                data-testid={`goal-${key}`}
              />
            </div>
          ))}
        </div>
        
        {updateGoalsMutation.isPending && (
          <p className="text-sm text-muted-foreground mt-4 text-center">
            Updating completion goals...
          </p>
        )}
      </CardContent>
    </Card>
  );
}