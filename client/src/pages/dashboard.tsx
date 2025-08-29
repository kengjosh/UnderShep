import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import GuidancePanel from "@/components/guidance-panel";
import MonthlyGrid from "@/components/monthly-grid";
import QuestionModal from "@/components/question-modal";
import DayStatusModal from "@/components/day-status-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Dashboard</h2>
              <p className="text-muted-foreground">
                {new Date().toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })} - Track your spiritual disciplines
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium">Current Streak</p>
                <p className="text-2xl font-bold text-primary" data-testid="text-current-streak">
                  {mockStats.currentStreak} days
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">This Month</p>
                <p className="text-2xl font-bold text-green-600" data-testid="text-monthly-completion">
                  {mockStats.monthlyCompletion}%
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Guidance Panel */}
          <GuidancePanel />

          {/* Personal Targets */}
          <Card>
            <CardHeader>
              <CardTitle>My Discipline Targets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                <div className="text-center p-3 bg-muted rounded-lg">
                  <i className="fas fa-book text-primary text-xl mb-2"></i>
                  <p className="font-medium text-sm">Bible Reading</p>
                  <p className="text-xs text-muted-foreground">3 Chapters</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <i className="fas fa-moon text-primary text-xl mb-2"></i>
                  <p className="font-medium text-sm">Fasting</p>
                  <p className="text-xs text-muted-foreground">3 Per Week</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <i className="fas fa-heart text-primary text-xl mb-2"></i>
                  <p className="font-medium text-sm">Morning Intimacy</p>
                  <p className="text-xs text-muted-foreground">45 mins</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <i className="fas fa-star text-primary text-xl mb-2"></i>
                  <p className="font-medium text-sm">Midnight Prayer</p>
                  <p className="text-xs text-muted-foreground">60 mins</p>
                </div>
                <div className="text-center p-3 bg-muted rounded-lg">
                  <i className="fas fa-leaf text-primary text-xl mb-2"></i>
                  <p className="font-medium text-sm">Meditation</p>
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
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Questions for Commander</CardTitle>
                <Button 
                  onClick={() => setQuestionModalOpen(true)}
                  data-testid="button-ask-question"
                >
                  Ask Question
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {questions && Array.isArray(questions) && questions.length > 0 ? (
                    questions.slice(0, 2).map((question: any) => (
                      <div key={question.id} className="p-3 bg-muted rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">{question.title}</span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            question.priority === 'High' ? 'bg-red-100 text-red-800' :
                            question.priority === 'Normal' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {question.priority}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{question.body}</p>
                        <div className="flex items-center mt-2 text-xs text-muted-foreground">
                          <i className="fas fa-clock mr-1"></i>
                          <span>{new Date(question.createdAt).toLocaleDateString()}</span>
                          <span className={`ml-auto ${
                            question.status === 'Answered' ? 'text-green-600' :
                            question.status === 'InProgress' ? 'text-blue-600' :
                            'text-orange-600'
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
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Meetings</CardTitle>
                <Button data-testid="button-book-meeting">
                  Book Meeting
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {meetings && Array.isArray(meetings) && meetings.length > 0 ? (
                    meetings.slice(0, 2).map((meeting: any) => (
                      <div key={meeting.id} className="p-3 bg-muted rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Meeting with Commander</span>
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                            Confirmed
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{meeting.notes || "Review progress and prayer requests"}</p>
                        <div className="flex items-center mt-2 text-xs text-muted-foreground">
                          <i className="fas fa-calendar mr-1"></i>
                          <span>{new Date(meeting.startsAt).toLocaleDateString()}</span>
                          <i className="fas fa-video ml-3 mr-1"></i>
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
          <Card>
            <CardHeader>
              <CardTitle>Monthly Progress Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: "Bible Reading", percentage: 89, color: "green" },
                  { label: "Morning Intimacy", percentage: 78, color: "green" },
                  { label: "Midnight Prayer", percentage: 72, color: "green" },
                  { label: "Fasting", percentage: 56, color: "yellow" },
                  { label: "Meditation", percentage: 94, color: "green" },
                ].map((item, index) => (
                  <div key={index} className="text-center">
                    <div className={`text-2xl font-bold ${
                      item.color === 'green' ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      {item.percentage}%
                    </div>
                    <div className="text-sm text-muted-foreground">{item.label}</div>
                    <div className="w-full bg-muted rounded-full h-2 mt-2">
                      <div 
                        className={`h-2 rounded-full ${
                          item.color === 'green' ? 'bg-green-600' : 'bg-yellow-600'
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
