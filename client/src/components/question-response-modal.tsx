import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Calendar, MessageSquare, Clock, Send } from "lucide-react";
import { format } from "date-fns";

interface Question {
  id: string;
  title: string;
  body: string;
  priority: string;
  status: string;
  createdAt: string;
  fromUserId: string;
  toCommanderId: string;
  fromUserName: string;
  subgroupId?: string;
  subgroupName?: string;
}

interface QuestionResponseModalProps {
  question: Question | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuestionResponseModal({ question, isOpen, onClose }: QuestionResponseModalProps) {
  const [responseMode, setResponseMode] = useState<'answer' | 'meeting'>('answer');
  const [answer, setAnswer] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('');
  const [meetingLocation, setMeetingLocation] = useState('');
  const [meetingNotes, setMeetingNotes] = useState('');
  const { toast } = useToast();

  // Answer question mutation
  const answerQuestionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PATCH", `/api/questions/${question!.id}`, { 
        status: 'Answered',
        answer: answer.trim()
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions/received"] });
      toast({
        title: "Question Answered",
        description: "Your response has been sent to the member.",
      });
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Send Answer",
        description: error.message || "Unable to send answer. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Schedule meeting mutation
  const scheduleMeetingMutation = useMutation({
    mutationFn: async () => {
      const meetingDateTime = new Date(`${meetingDate}T${meetingTime}`);
      const endDateTime = new Date(meetingDateTime.getTime() + 60 * 60 * 1000); // 1 hour later
      
      const res = await apiRequest("POST", "/api/meetings", {
        communityId: 'default',
        subgroupId: question!.subgroupId || null,
        memberId: question!.fromUserId,
        commanderId: question!.toCommanderId,
        startsAt: meetingDateTime.toISOString(),
        endsAt: endDateTime.toISOString(),
        notes: meetingNotes.trim() || `Discussion about: ${question!.title}`,
        location: meetingLocation.trim() || 'TBD'
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions/received"] });
      
      // Also mark question as meeting scheduled
      updateQuestionStatusMutation.mutate('Meeting Scheduled');
      
      toast({
        title: "Meeting Scheduled",
        description: "Meeting has been scheduled to discuss this question.",
      });
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Schedule Meeting",
        description: error.message || "Unable to schedule meeting. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update question status mutation
  const updateQuestionStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await apiRequest("PATCH", `/api/questions/${question!.id}`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions/received"] });
    },
  });

  const handleClose = () => {
    setResponseMode('answer');
    setAnswer('');
    setMeetingDate('');
    setMeetingTime('');
    setMeetingLocation('');
    setMeetingNotes('');
    onClose();
  };

  const handleSubmitAnswer = () => {
    if (!answer.trim()) {
      toast({
        title: "Answer Required",
        description: "Please provide an answer before submitting.",
        variant: "destructive",
      });
      return;
    }
    answerQuestionMutation.mutate();
  };

  const handleScheduleMeeting = () => {
    if (!meetingDate || !meetingTime) {
      toast({
        title: "Date and Time Required",
        description: "Please select both date and time for the meeting.",
        variant: "destructive",
      });
      return;
    }
    scheduleMeetingMutation.mutate();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Urgent": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "High": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "Normal": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "Low": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  if (!question) return null;

  // Get tomorrow as minimum date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = format(tomorrow, 'yyyy-MM-dd');

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]" data-testid="modal-question-response">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <span>Respond to Question</span>
          </DialogTitle>
          <DialogDescription>
            Choose how you'd like to respond to this member's question.
          </DialogDescription>
        </DialogHeader>

        {/* Question Details */}
        <div className="space-y-4">
          <div className="p-4 bg-muted/30 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">{question.title}</h3>
              <Badge className={getPriorityColor(question.priority)} data-testid="badge-priority">
                {question.priority}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-2" data-testid="text-question-body">
              {question.body}
            </p>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>From: {question.fromUserName}</span>
              <span>{format(new Date(question.createdAt), 'MMM d, yyyy h:mm a')}</span>
            </div>
          </div>

          {/* Response Mode Selection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">How would you like to respond?</Label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={responseMode === 'answer' ? 'default' : 'outline'}
                onClick={() => setResponseMode('answer')}
                className="flex items-center space-x-2 p-4 h-auto"
                data-testid="button-mode-answer"
              >
                <MessageSquare className="h-4 w-4" />
                <div className="text-left">
                  <div className="font-medium">Answer Now</div>
                  <div className="text-xs opacity-75">Provide a written response</div>
                </div>
              </Button>
              <Button
                variant={responseMode === 'meeting' ? 'default' : 'outline'}
                onClick={() => setResponseMode('meeting')}
                className="flex items-center space-x-2 p-4 h-auto"
                data-testid="button-mode-meeting"
              >
                <Calendar className="h-4 w-4" />
                <div className="text-left">
                  <div className="font-medium">Schedule Meeting</div>
                  <div className="text-xs opacity-75">Discuss in person</div>
                </div>
              </Button>
            </div>
          </div>

          {/* Answer Mode */}
          {responseMode === 'answer' && (
            <div className="space-y-3">
              <Label htmlFor="answer">Your Answer</Label>
              <Textarea
                id="answer"
                placeholder="Type your response to this question..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                rows={6}
                data-testid="textarea-answer"
              />
            </div>
          )}

          {/* Meeting Mode */}
          {responseMode === 'meeting' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="meeting-date">Meeting Date</Label>
                  <input
                    id="meeting-date"
                    type="date"
                    min={minDate}
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                    data-testid="input-meeting-date"
                  />
                </div>
                <div>
                  <Label htmlFor="meeting-time">Meeting Time</Label>
                  <input
                    id="meeting-time"
                    type="time"
                    value={meetingTime}
                    onChange={(e) => setMeetingTime(e.target.value)}
                    className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                    data-testid="input-meeting-time"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="meeting-location">Location</Label>
                <input
                  id="meeting-location"
                  type="text"
                  placeholder="e.g., Pastor's Office, Video Call, etc."
                  value={meetingLocation}
                  onChange={(e) => setMeetingLocation(e.target.value)}
                  className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm"
                  data-testid="input-meeting-location"
                />
              </div>
              <div>
                <Label htmlFor="meeting-notes">Meeting Notes (Optional)</Label>
                <Textarea
                  id="meeting-notes"
                  placeholder="Additional details about what will be discussed..."
                  value={meetingNotes}
                  onChange={(e) => setMeetingNotes(e.target.value)}
                  rows={3}
                  data-testid="textarea-meeting-notes"
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={answerQuestionMutation.isPending || scheduleMeetingMutation.isPending}
              data-testid="button-cancel-response"
            >
              Cancel
            </Button>
            {responseMode === 'answer' ? (
              <Button
                onClick={handleSubmitAnswer}
                disabled={answerQuestionMutation.isPending || !answer.trim()}
                data-testid="button-submit-answer"
              >
                {answerQuestionMutation.isPending ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Answer
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={handleScheduleMeeting}
                disabled={scheduleMeetingMutation.isPending || !meetingDate || !meetingTime}
                data-testid="button-schedule-meeting"
              >
                {scheduleMeetingMutation.isPending ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  <>
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Meeting
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}