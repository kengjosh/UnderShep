import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Shield, MessageSquare, Calendar, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MySubgroup() {
  const { toast } = useToast();
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [isMeetingDialogOpen, setIsMeetingDialogOpen] = useState(false);
  const [questionText, setQuestionText] = useState("");
  const [questionPriority, setQuestionPriority] = useState("medium");
  const [meetingTitle, setMeetingTitle] = useState("");
  const [meetingDescription, setMeetingDescription] = useState("");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("");

  // Get user's subgroup info
  const { data: subgroupInfo, isLoading } = useQuery({
    queryKey: ["/api/user/subgroup"],
  });

  // Submit question mutation
  const submitQuestionMutation = useMutation({
    mutationFn: async (data: { text: string; priority: string; targetUserId: string }) => {
      const res = await apiRequest("POST", "/api/questions", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      setIsQuestionDialogOpen(false);
      setQuestionText("");
      setQuestionPriority("medium");
      toast({
        title: "Question Sent",
        description: "Your question has been sent to your commander.",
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
    mutationFn: async (data: { title: string; description: string; scheduledAt: string; attendeeId: string }) => {
      const res = await apiRequest("POST", "/api/meetings", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      setIsMeetingDialogOpen(false);
      setMeetingTitle("");
      setMeetingDescription("");
      setMeetingDate("");
      setMeetingTime("");
      toast({
        title: "Meeting Requested",
        description: "Your meeting request has been sent to your commander.",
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
      text: questionText,
      priority: questionPriority,
      targetUserId: subgroupInfo.commander.id,
    });
  };

  const handleSubmitMeeting = () => {
    if (!meetingTitle.trim() || !meetingDate || !meetingTime || !subgroupInfo?.commander?.id) return;
    
    const scheduledAt = new Date(`${meetingDate}T${meetingTime}`).toISOString();
    
    submitMeetingMutation.mutate({
      title: meetingTitle,
      description: meetingDescription,
      scheduledAt,
      attendeeId: subgroupInfo.commander.id,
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
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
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
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="meetingDate">Preferred Date</Label>
                      <Input
                        id="meetingDate"
                        type="date"
                        value={meetingDate}
                        onChange={(e) => setMeetingDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="meetingTime">Preferred Time</Label>
                      <Input
                        id="meetingTime"
                        type="time"
                        value={meetingTime}
                        onChange={(e) => setMeetingTime(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={handleSubmitMeeting}
                    disabled={!meetingTitle.trim() || !meetingDate || !meetingTime || submitMeetingMutation.isPending}
                    className="w-full"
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
  );
}