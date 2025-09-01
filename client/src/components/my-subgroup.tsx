import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useIsMobile } from "@/hooks/use-mobile";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Users, Shield, MessageSquare, Calendar, User, CalendarIcon, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export default function MySubgroup() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [isMeetingDialogOpen, setIsMeetingDialogOpen] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [questionPriority, setQuestionPriority] = useState("Normal");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [meetingDescription, setMeetingDescription] = useState("");
  const [meetingDate, setMeetingDate] = useState<Date | undefined>(undefined);
  const [meetingTime, setMeetingTime] = useState("");

  // Get user's subgroup info
  const { data: subgroupInfo, isLoading } = useQuery<{
    subgroup?: {
      id: string;
      name: string;
      commanderId: string;
      createdAt: string;
    };
    commander?: {
      id: string;
      displayName: string;
      email: string;
    };
  }>({
    queryKey: ["/api/user/subgroup"],
  });

  // Submit question mutation
  const submitQuestionMutation = useMutation({
    mutationFn: async (data: { title: string; body: string; priority: string; toCommanderId: string; communityId: string; subgroupId: string | null }) => {
      const res = await apiRequest("POST", "/api/questions", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setIsQuestionDialogOpen(false);
      setQuestionText("");
      setQuestionPriority("Normal");
      toast({
        title: "Question Sent",
        description: "Your question has been sent to your commander. Check Questions page.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send question",
        variant: "destructive",
      });
    },
  });

  // Submit meeting request mutation
  const submitMeetingMutation = useMutation({
    mutationFn: async (data: {
      communityId: string;
      subgroupId: string | null;
      memberId: string;
      commanderId: string;
      startsAt: string;
      endsAt: string;
      notes?: string;
      location?: string;
    }) => {
      const res = await apiRequest("POST", "/api/meetings", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      setIsMeetingDialogOpen(false);
      setMeetingTitle("");
      setMeetingDescription("");
      setMeetingDate(undefined);
      setMeetingTime("");
      toast({
        title: "Meeting Requested",
        description: "Your meeting request has been sent to your commander. Check Meetings page.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to request meeting",
        variant: "destructive",
      });
    },
  });

  const handleSubmitQuestion = () => {
    if (!questionText.trim() || !subgroupInfo?.commander?.id) return;
    
    submitQuestionMutation.mutate({
      title: `Question from ${user?.displayName || 'Member'}`,
      body: questionText,
      priority: questionPriority, // Use exact enum value
      toCommanderId: subgroupInfo.commander.id,
      communityId: 'default',
      subgroupId: subgroupInfo.subgroup?.id || null,
    });
  };

  const handleSubmitMeeting = () => {
    if (!meetingTitle.trim() || !meetingDate || !meetingTime || !subgroupInfo?.commander?.id) return;
    
    const scheduledAt = new Date(`${format(meetingDate, 'yyyy-MM-dd')}T${meetingTime}`).toISOString();
    const endsAt = new Date(new Date(scheduledAt).getTime() + 60 * 60 * 1000).toISOString(); // 1 hour meeting
    
    submitMeetingMutation.mutate({
      communityId: 'default',
      subgroupId: subgroupInfo.subgroup?.id || null,
      memberId: user?.id || '', // Current user is the member requesting the meeting
      commanderId: subgroupInfo.commander.id,
      startsAt: scheduledAt,
      endsAt: endsAt,
      notes: `${meetingTitle}${meetingDescription ? ': ' + meetingDescription : ''}`,
      location: 'TBD'
    });
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground mt-2">Loading your subgroup...</p>
      </div>
    );
  }

  if (!subgroupInfo?.subgroup) {
    return (
      <div className="text-center py-12">
        <Users className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Not Assigned to a Subgroup</h3>
        <p className="text-muted-foreground">
          You haven't been assigned to a subgroup yet. Contact your administrator if you believe this is an error.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        {/* Mobile Navigation */}
        {isMobile && <MobileNav />}
        
        {/* Desktop Sidebar */}
        {!isMobile && <Sidebar />}
        
        <main className="flex-1 p-6">
          <div className="space-y-6">
            {/* Subgroup Info Card */}
            <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            My Subgroup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="text-xl font-semibold">{subgroupInfo.subgroup.name}</h3>
            <p className="text-muted-foreground">
              Member since {new Date(subgroupInfo.subgroup.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Commander Info */}
          {subgroupInfo.commander && (
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">{subgroupInfo.commander.displayName}</h4>
                  <p className="text-sm text-muted-foreground">Commander</p>
                </div>
              </div>
              <Badge variant="secondary">Leader</Badge>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Ask Question
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ask Your Commander</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="question">Question</Label>
                    <Textarea
                      id="question"
                      placeholder="What would you like to ask your commander?"
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select value={questionPriority} onValueChange={setQuestionPriority}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Normal">Normal</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    onClick={handleSubmitQuestion}
                    disabled={!questionText.trim() || submitQuestionMutation.isPending}
                    className="w-full"
                  >
                    {submitQuestionMutation.isPending ? "Sending..." : "Send Question"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isMeetingDialogOpen} onOpenChange={setIsMeetingDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1">
                  <Calendar className="h-4 w-4 mr-2" />
                  Book Meeting
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Request Meeting with Commander</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="meetingTitle">Meeting Title</Label>
                    <Input
                      id="meetingTitle"
                      placeholder="e.g., Monthly Check-in"
                      value={meetingTitle}
                      onChange={(e) => setMeetingTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="meetingDescription">Description (Optional)</Label>
                    <Textarea
                      id="meetingDescription"
                      placeholder="What would you like to discuss?"
                      value={meetingDescription}
                      onChange={(e) => setMeetingDescription(e.target.value)}
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label>Preferred Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !meetingDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {meetingDate ? format(meetingDate, "PPP") : <span>Pick a date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <CalendarComponent
                            mode="single"
                            selected={meetingDate}
                            onSelect={setMeetingDate}
                            disabled={(date) =>
                              date < new Date() || date < new Date("1900-01-01")
                            }
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div>
                      <Label htmlFor="meetingTime">Preferred Time</Label>
                      <Select value={meetingTime} onValueChange={setMeetingTime}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a time">
                            <div className="flex items-center">
                              <Clock className="mr-2 h-4 w-4" />
                              {meetingTime || "Select time"}
                            </div>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="09:00">9:00 AM</SelectItem>
                          <SelectItem value="10:00">10:00 AM</SelectItem>
                          <SelectItem value="11:00">11:00 AM</SelectItem>
                          <SelectItem value="14:00">2:00 PM</SelectItem>
                          <SelectItem value="15:00">3:00 PM</SelectItem>
                          <SelectItem value="16:00">4:00 PM</SelectItem>
                          <SelectItem value="17:00">5:00 PM</SelectItem>
                          <SelectItem value="18:00">6:00 PM</SelectItem>
                          <SelectItem value="19:00">7:00 PM</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="bg-muted p-3 rounded-lg text-sm text-muted-foreground">
                    💡 Your commander will receive this meeting request and can confirm or suggest alternative times.
                  </div>
                  <Button 
                    onClick={handleSubmitMeeting}
                    disabled={!meetingTitle.trim() || !meetingDate || !meetingTime || submitMeetingMutation.isPending}
                    className="w-full"
                    data-testid="button-submit-meeting"
                  >
                    {submitMeetingMutation.isPending ? "Requesting..." : "Request Meeting"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}