import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import GuidancePanel from "@/components/guidance-panel";
import MonthlyGrid from "@/components/monthly-grid";
import QuestionModal from "@/components/question-modal";
import DayStatusModal from "@/components/day-status-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Moon, Heart, Star, Leaf, Target, TrendingUp, Calendar, MessageCircle, Plus, Clock, Video, BarChart3, CheckCircle } from "lucide-react";

export default function Dashboard() {
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [dayStatusModalOpen, setDayStatusModalOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<{ discipline: string; day: number } | null>(null);

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  // Get user's memberships
  const { data: memberships } = useQuery({
    queryKey: ["/api/memberships"],
  });

  // Get user's questions
  const { data: questions } = useQuery({
    queryKey: ["/api/questions"],
  });

  // Get user's meetings
  const { data: meetings } = useQuery({
    queryKey: ["/api/meetings"],
  });

  const onCellClick = (discipline: string, day: number) => {
    setSelectedDay({ discipline, day });
    setDayStatusModalOpen(true);
  };

  const mockStats = {
    currentStreak: 12,
    monthlyCompletion: 78,
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-background via-background to-primary/5">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-gradient-to-r from-card/80 to-card/60 backdrop-blur-sm border-b border-border/50 px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Dashboard</h2>
              <p className="text-muted-foreground text-lg">
                {new Date().toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })} - Track your spiritual disciplines
              </p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20">
                <div className="flex items-center justify-center mb-2">
                  <Target className="w-5 h-5 text-primary mr-2" />
                  <p className="text-sm font-medium">Current Streak</p>
                </div>
                <p className="text-3xl font-bold text-primary" data-testid="text-current-streak">
                  {mockStats.currentStreak}
                </p>
                <p className="text-xs text-muted-foreground">days</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 rounded-xl border border-green-500/20">
                <div className="flex items-center justify-center mb-2">
                  <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                  <p className="text-sm font-medium">This Month</p>
                </div>
                <p className="text-3xl font-bold text-green-600" data-testid="text-monthly-completion">
                  {mockStats.monthlyCompletion}
                </p>
                <p className="text-xs text-muted-foreground">% complete</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Guidance Panel */}
          <GuidancePanel />

          {/* Personal Targets */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center">
                <Target className="w-6 h-6 mr-3 text-primary" />
                My Discipline Targets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="group text-center p-4 bg-gradient-to-br from-blue-500/10 to-blue-500/5 rounded-xl border border-blue-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Bible Reading</p>
                  <p className="text-xs text-muted-foreground">3 Chapters</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 rounded-xl border border-purple-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Moon className="w-8 h-8 text-purple-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Fasting</p>
                  <p className="text-xs text-muted-foreground">3 Per Week</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-red-500/10 to-red-500/5 rounded-xl border border-red-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Heart className="w-8 h-8 text-red-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Morning Intimacy</p>
                  <p className="text-xs text-muted-foreground">45 mins</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 rounded-xl border border-yellow-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Star className="w-8 h-8 text-yellow-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Midnight Prayer</p>
                  <p className="text-xs text-muted-foreground">60 mins</p>
                </div>
                <div className="group text-center p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 rounded-xl border border-green-500/20 hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer">
                  <Leaf className="w-8 h-8 text-green-600 mx-auto mb-3 group-hover:scale-110 transition-transform duration-200" />
                  <p className="font-semibold text-sm mb-1">Meditation</p>
                  <p className="text-xs text-muted-foreground">15 mins</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Tracking Grid */}
          <MonthlyGrid 
            month={currentMonth}
            year={currentYear}
            onCellClick={onCellClick}
          />

          {/* Quick Actions & Recent Activity */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Questions Panel */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center">
                  <MessageCircle className="w-5 h-5 mr-3 text-primary" />
                  Questions for Commander
                </CardTitle>
                <Button 
                  onClick={() => setQuestionModalOpen(true)}
                  data-testid="button-ask-question"
                  className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Ask Question
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {questions && Array.isArray(questions) && questions.length > 0 ? (
                    questions.slice(0, 2).map((question: any) => (
                      <div key={question.id} className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50 hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">{question.title}</span>
                          <span className={`px-3 py-1 text-xs rounded-full font-medium ${
                            question.priority === 'High' ? 'bg-red-100 text-red-800' :
                            question.priority === 'Normal' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {question.priority}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{question.body}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Clock className="w-3 h-3 mr-2" />
                          <span>{new Date(question.createdAt).toLocaleDateString()}</span>
                          <span className={`ml-auto px-2 py-1 rounded-full font-medium ${
                            question.status === 'Answered' ? 'bg-green-100 text-green-700' :
                            question.status === 'InProgress' ? 'bg-blue-100 text-blue-700' :
                            'bg-orange-100 text-orange-700'
                          }`}>
                            {question.status}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 border border-dashed border-border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">No questions yet</p>
                      <button 
                        className="text-sm text-primary hover:underline mt-1"
                        onClick={() => setQuestionModalOpen(true)}
                      >
                        Ask your first question
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Meetings Panel */}
            <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold flex items-center">
                  <Calendar className="w-5 h-5 mr-3 text-primary" />
                  Meetings
                </CardTitle>
                <Button 
                  data-testid="button-book-meeting"
                  className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Book Meeting
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {meetings && Array.isArray(meetings) && meetings.length > 0 ? (
                    meetings.slice(0, 2).map((meeting: any) => (
                      <div key={meeting.id} className="p-4 bg-gradient-to-br from-muted/50 to-muted/30 rounded-xl border border-border/50 hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold">Meeting with Commander</span>
                          <span className="px-3 py-1 text-xs bg-green-100 text-green-800 rounded-full font-medium">
                            <CheckCircle className="w-3 h-3 inline mr-1" />
                            Confirmed
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{meeting.notes || "Review progress and prayer requests"}</p>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3 mr-2" />
                          <span>{new Date(meeting.startsAt).toLocaleDateString()}</span>
                          <Video className="w-3 h-3 ml-4 mr-2" />
                          <span>{meeting.location || "Online"}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 border border-dashed border-border rounded-lg text-center">
                      <p className="text-sm text-muted-foreground">No meetings scheduled</p>
                      <button className="text-sm text-primary hover:underline mt-1">
                        View available times
                      </button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Progress Analytics */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold flex items-center">
                <BarChart3 className="w-6 h-6 mr-3 text-primary" />
                Monthly Progress Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {[
                  { label: "Bible Reading", percentage: 89, color: "green", icon: BookOpen },
                  { label: "Morning Intimacy", percentage: 78, color: "green", icon: Heart },
                  { label: "Midnight Prayer", percentage: 72, color: "green", icon: Star },
                  { label: "Fasting", percentage: 56, color: "yellow", icon: Moon },
                  { label: "Meditation", percentage: 94, color: "green", icon: Leaf },
                ].map((item, index) => (
                  <div key={index} className="text-center p-4 bg-gradient-to-br from-muted/30 to-muted/10 rounded-xl border border-border/30 hover:shadow-lg transition-all duration-300 hover:scale-105">
                    <item.icon className={`w-8 h-8 mx-auto mb-3 ${
                      item.color === 'green' ? 'text-green-600' : 'text-yellow-600'
                    }`} />
                    <div className={`text-3xl font-bold mb-1 ${
                      item.color === 'green' ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      {item.percentage}%
                    </div>
                    <div className="text-sm font-medium text-muted-foreground mb-3">{item.label}</div>
                    <div className="w-full bg-muted/50 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full transition-all duration-1000 ${
                          item.color === 'green' ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gradient-to-r from-yellow-500 to-yellow-600'
                        }`}
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <QuestionModal 
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
      />

      <DayStatusModal
        isOpen={dayStatusModalOpen}
        onClose={() => setDayStatusModalOpen(false)}
        discipline={selectedDay?.discipline || ""}
        day={selectedDay?.day || 1}
      />
    </div>
  );
}
