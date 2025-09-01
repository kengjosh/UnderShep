import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useIsMobile } from "@/hooks/use-mobile";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import Header from "@/components/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, Clock, MapPin, Video } from "lucide-react";

export default function Meetings() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();

  // Get user's meetings
  const { data: meetings, isLoading } = useQuery<any[]>({
    queryKey: ["/api/meetings"],
  });

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isUpcoming = (dateString: string) => {
    return new Date(dateString) > new Date();
  };

  const upcomingMeetings = meetings?.filter((meeting: any) => isUpcoming(meeting.startsAt)) || [];
  const pastMeetings = meetings?.filter((meeting: any) => !isUpcoming(meeting.startsAt)) || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        {/* Mobile Navigation */}
        {isMobile && <MobileNav />}
        
        {/* Desktop Sidebar */}
        {!isMobile && <Sidebar />}
        
        <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Meetings</h2>
              <p className="text-muted-foreground">
                Schedule and manage meetings with your commander
              </p>
            </div>
            <Button 
              data-testid="button-book-meeting"
              onClick={() => setLocation("/my-subgroup")}
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              Book Meeting
            </Button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <Tabs defaultValue="upcoming" className="w-full">
            <TabsList>
              <TabsTrigger value="upcoming">
                Upcoming ({upcomingMeetings.length})
              </TabsTrigger>
              <TabsTrigger value="past">Past Meetings</TabsTrigger>
              <TabsTrigger value="schedule">Schedule New</TabsTrigger>
            </TabsList>

            <TabsContent value="upcoming" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Meetings</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="text-muted-foreground mt-2">Loading meetings...</p>
                    </div>
                  ) : upcomingMeetings.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingMeetings.map((meeting: any) => (
                        <div key={meeting.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium text-lg mb-2">Meeting with Commander</h3>
                              <div className="space-y-2 text-sm text-muted-foreground">
                                <div className="flex items-center">
                                  <CalendarDays className="h-4 w-4 mr-2" />
                                  <span>{formatDateTime(meeting.startsAt)}</span>
                                </div>
                                <div className="flex items-center">
                                  <Clock className="h-4 w-4 mr-2" />
                                  <span>
                                    {formatTime(meeting.startsAt)} - {formatTime(meeting.endsAt)}
                                  </span>
                                </div>
                                <div className="flex items-center">
                                  {meeting.location?.includes('http') ? (
                                    <Video className="h-4 w-4 mr-2" />
                                  ) : (
                                    <MapPin className="h-4 w-4 mr-2" />
                                  )}
                                  <span>{meeting.location || "Location TBD"}</span>
                                </div>
                                {meeting.notes && (
                                  <div className="mt-2">
                                    <p className="text-sm">{meeting.notes}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col items-end space-y-2 ml-4">
                              <Badge className="bg-green-100 text-green-800">
                                Confirmed
                              </Badge>
                              <div className="flex space-x-2">
                                <Button size="sm" variant="outline">
                                  Reschedule
                                </Button>
                                {meeting.location?.includes('http') && (
                                  <Button size="sm">
                                    Join Call
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">No upcoming meetings</h3>
                      <p className="text-muted-foreground mb-4">
                        Schedule a meeting with your commander to discuss your progress.
                      </p>
                      <Button onClick={() => setLocation("/my-subgroup")}>
                        Book Your First Meeting
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="past" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Past Meetings</CardTitle>
                </CardHeader>
                <CardContent>
                  {pastMeetings.length > 0 ? (
                    <div className="space-y-4">
                      {pastMeetings.map((meeting: any) => (
                        <div key={meeting.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium text-lg mb-2">Meeting with Commander</h3>
                              <div className="space-y-2 text-sm text-muted-foreground">
                                <div className="flex items-center">
                                  <CalendarDays className="h-4 w-4 mr-2" />
                                  <span>{formatDateTime(meeting.startsAt)}</span>
                                </div>
                                {meeting.outcome && (
                                  <div className="mt-2 p-2 bg-muted rounded">
                                    <h4 className="font-medium text-foreground mb-1">Meeting Outcome:</h4>
                                    <p className="text-sm">{meeting.outcome}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                            <Badge variant="secondary">
                              Completed
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">No past meetings</h3>
                      <p className="text-muted-foreground">
                        Your meeting history will appear here.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="schedule" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Schedule New Meeting</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">Meeting Scheduler</h3>
                    <p className="text-muted-foreground mb-4">
                      Choose from available time slots with your commander.
                    </p>
                    <Button onClick={() => setLocation("/my-subgroup")}>
                      View Available Times
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      </div>
    </div>
  );
}
