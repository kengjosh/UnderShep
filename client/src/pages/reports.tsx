import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import { BarChart, TrendingUp, TrendingDown, BookOpen, Heart, Star, Moon, Leaf, Calendar } from "lucide-react";

export default function Reports() {
  const isMobile = useIsMobile();
  const { data: user } = useQuery({
    queryKey: ["/api/user"]
  });

  // Mock report data - in real implementation, this would come from the API
  const monthlyStats = [
    { month: "January", bibleReading: 85, morningIntimacy: 78, midnightPrayer: 82, fasting: 56, meditation: 91 },
    { month: "February", bibleReading: 89, morningIntimacy: 82, midnightPrayer: 78, fasting: 62, meditation: 88 },
    { month: "March", bibleReading: 92, morningIntimacy: 85, midnightPrayer: 86, fasting: 68, meditation: 94 },
    { month: "April", bibleReading: 88, morningIntimacy: 79, midnightPrayer: 83, fasting: 71, meditation: 89 },
  ];

  const disciplines = [
    { key: "bibleReading", label: "Bible Reading", icon: BookOpen },
    { key: "morningIntimacy", label: "Morning Intimacy", icon: Heart },
    { key: "midnightPrayer", label: "Midnight Prayer", icon: Star },
    { key: "fasting", label: "Fasting", icon: Moon },
    { key: "meditation", label: "Meditation", icon: Leaf },
  ];

  const currentMonth = monthlyStats[monthlyStats.length - 1];
  const previousMonth = monthlyStats[monthlyStats.length - 2];

  return (
    <div className="flex h-screen bg-gradient-to-br from-background to-muted/20">
      {/* Mobile Navigation */}
      {isMobile && <MobileNav />}
      
      {/* Desktop Sidebar */}
      {!isMobile && <Sidebar />}
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8 space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground flex items-center">
                <BarChart className="w-8 h-8 mr-3 text-primary" />
                Progress Reports
              </h1>
              <p className="text-muted-foreground mt-1">Analyze your spiritual discipline trends</p>
            </div>
            <Badge variant="outline" className="text-sm px-4 py-2">
              <Calendar className="w-4 h-4 mr-2" />
              {currentMonth.month} 2025
            </Badge>
          </div>

          {/* Current Month Overview */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Current Month Performance</CardTitle>
              <CardDescription>Your discipline completion rates for {currentMonth.month}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {disciplines.map((discipline) => {
                  const current = currentMonth[discipline.key as keyof typeof currentMonth] as number;
                  const previous = previousMonth[discipline.key as keyof typeof previousMonth] as number;
                  const change = current - previous;
                  const isImprovement = change > 0;
                  
                  return (
                    <div key={discipline.key} className="text-center p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-border/30 hover:shadow-lg transition-all duration-300">
                      <discipline.icon className={`w-8 h-8 mx-auto mb-3 ${
                        current >= 80 ? 'text-green-600' : 
                        current >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`} />
                      <div className={`text-3xl font-bold mb-1 ${
                        current >= 80 ? 'text-green-600' : 
                        current >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {current}%
                      </div>
                      <div className="text-sm font-medium text-muted-foreground mb-2">{discipline.label}</div>
                      <div className="flex items-center justify-center">
                        {isImprovement ? (
                          <TrendingUp className="w-4 h-4 mr-1 text-green-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 mr-1 text-red-600" />
                        )}
                        <span className={`text-sm font-medium ${
                          isImprovement ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {isImprovement ? '+' : ''}{change}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Monthly Trends */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Monthly Trends</CardTitle>
              <CardDescription>Your progress over the last 4 months</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {disciplines.map((discipline) => (
                  <div key={discipline.key} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <discipline.icon className="w-5 h-5 text-primary" />
                        <h3 className="font-semibold">{discipline.label}</h3>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        Current: {currentMonth[discipline.key as keyof typeof currentMonth]}%
                      </Badge>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {monthlyStats.map((month) => {
                        const percentage = month[discipline.key as keyof typeof month] as number;
                        return (
                          <div key={month.month} className="text-center p-3 bg-gradient-to-br from-muted/20 to-muted/5 rounded-lg border border-border/20">
                            <div className="text-xs text-muted-foreground mb-1">{month.month}</div>
                            <div className={`text-lg font-bold ${
                              percentage >= 80 ? 'text-green-600' : 
                              percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {percentage}%
                            </div>
                            <div className="w-full bg-muted/50 rounded-full h-2 mt-2">
                              <div 
                                className={`h-2 rounded-full transition-all duration-1000 ${
                                  percentage >= 80 ? 'bg-gradient-to-r from-green-500 to-green-600' :
                                  percentage >= 60 ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' :
                                  'bg-gradient-to-r from-red-500 to-red-600'
                                }`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Summary Stats */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/20">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold text-green-700 dark:text-green-400">
                  {Math.max(...disciplines.map(d => currentMonth[d.key as keyof typeof currentMonth] as number))}%
                </CardTitle>
                <CardDescription>Best Discipline This Month</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/20">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                  {Math.round(disciplines.reduce((sum, d) => sum + (currentMonth[d.key as keyof typeof currentMonth] as number), 0) / disciplines.length)}%
                </CardTitle>
                <CardDescription>Average Completion Rate</CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/20 dark:to-purple-900/20">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-bold text-purple-700 dark:text-purple-400">
                  {disciplines.filter(d => {
                    const current = currentMonth[d.key as keyof typeof currentMonth] as number;
                    const previous = previousMonth[d.key as keyof typeof previousMonth] as number;
                    return current > previous;
                  }).length}
                </CardTitle>
                <CardDescription>Disciplines Improved</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}