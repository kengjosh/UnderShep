import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useIsMobile } from "@/hooks/use-mobile";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import { Users, BookOpen, Heart, Star, Moon, Leaf, User, Crown } from "lucide-react";

export default function Subgroup() {
  const isMobile = useIsMobile();
  const { data: memberships } = useQuery({
    queryKey: ["/api/memberships"],
    queryFn: async () => {
      const response = await fetch("/api/memberships");
      if (!response.ok) throw new Error("Failed to fetch memberships");
      return response.json();
    }
  });

  // Mock data for now - in real implementation, this would come from the API
  const subgroupMembers = [
    { 
      id: "1", 
      name: "John Smith", 
      role: "Commander",
      bibleReading: 95, 
      morningIntimacy: 88, 
      midnightPrayer: 82, 
      fasting: 67, 
      meditation: 91 
    },
    { 
      id: "2", 
      name: "Sarah Johnson", 
      role: "Member",
      bibleReading: 78, 
      morningIntimacy: 85, 
      midnightPrayer: 73, 
      fasting: 45, 
      meditation: 88 
    },
    { 
      id: "3", 
      name: "Michael Chen", 
      role: "Member",
      bibleReading: 92, 
      morningIntimacy: 79, 
      midnightPrayer: 86, 
      fasting: 58, 
      meditation: 94 
    },
    { 
      id: "4", 
      name: "Emily Rodriguez", 
      role: "Member",
      bibleReading: 87, 
      morningIntimacy: 93, 
      midnightPrayer: 78, 
      fasting: 72, 
      meditation: 89 
    }
  ];

  const disciplines = [
    { key: "bibleReading", label: "Bible Reading", icon: BookOpen },
    { key: "morningIntimacy", label: "Morning Intimacy", icon: Heart },
    { key: "midnightPrayer", label: "Midnight Prayer", icon: Star },
    { key: "fasting", label: "Fasting", icon: Moon },
    { key: "meditation", label: "Meditation", icon: Leaf },
  ];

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
                <Users className="w-8 h-8 mr-3 text-primary" />
                My Subgroup
              </h1>
              <p className="text-muted-foreground mt-1">Track progress and support each other</p>
            </div>
            <Badge variant="outline" className="text-sm px-4 py-2">
              <Users className="w-4 h-4 mr-2" />
              {subgroupMembers.length} Members
            </Badge>
          </div>

          {/* Subgroup Progress Grid */}
          <div className="grid gap-6">
            {subgroupMembers.map((member) => (
              <Card key={member.id} className="border-0 shadow-lg bg-gradient-to-br from-card/90 to-card/70 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        {member.role === "Commander" ? (
                          <Crown className="w-6 h-6 text-primary" />
                        ) : (
                          <User className="w-6 h-6 text-primary" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{member.name}</CardTitle>
                        <CardDescription>
                          <Badge variant={member.role === "Commander" ? "default" : "secondary"}>
                            {member.role}
                          </Badge>
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary">
                        {Math.round((member.bibleReading + member.morningIntimacy + member.midnightPrayer + member.fasting + member.meditation) / 5)}%
                      </div>
                      <div className="text-sm text-muted-foreground">Overall</div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {disciplines.map((discipline) => {
                      const percentage = member[discipline.key as keyof typeof member] as number;
                      return (
                        <div key={discipline.key} className="text-center p-3 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-border/30">
                          <discipline.icon className={`w-6 h-6 mx-auto mb-2 ${
                            percentage >= 80 ? 'text-green-600' : 
                            percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                          }`} />
                          <div className={`text-xl font-bold mb-1 ${
                            percentage >= 80 ? 'text-green-600' : 
                            percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {percentage}%
                          </div>
                          <div className="text-xs text-muted-foreground">{discipline.label}</div>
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
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}