import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/header";
import { BarChart, Calendar } from "lucide-react";

export default function Reports() {
  const { data: user } = useQuery({
    queryKey: ["/api/user"]
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <Header />
      <main className="overflow-y-auto">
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
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Badge>
          </div>

          {/* Empty State */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Reports Coming Soon</CardTitle>
              <CardDescription>
                Progress reports will be available once you start tracking your disciplines and have data to analyze.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="p-8 text-center text-muted-foreground">
                <BarChart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">No tracking data yet</p>
                <p className="text-sm">Start logging your daily disciplines to see progress reports and trends here.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}