import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useIsMobile } from "@/hooks/use-mobile";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import MobileNav from "@/components/mobile-nav";
import QuestionModal from "@/components/question-modal";
import QuestionResponseModal from "@/components/question-response-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function Questions() {
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const isMobile = useIsMobile();

  // Get user's sent questions
  const { data: sentQuestions, isLoading: loadingSent } = useQuery<any[]>({
    queryKey: ["/api/questions"],
  });

  // Get received questions (if user is a commander)
  const { data: receivedQuestions, isLoading: loadingReceived } = useQuery<any[]>({
    queryKey: ["/api/questions/received"],
  });

  const updateQuestionMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await apiRequest("PATCH", `/api/questions/${id}`, { status });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions/received"] });
    },
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Urgent": return "bg-red-100 text-red-800";
      case "High": return "bg-orange-100 text-orange-800";
      case "Normal": return "bg-yellow-100 text-yellow-800";
      case "Low": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Answered": return "text-green-600";
      case "InProgress": return "text-blue-600";
      case "Open": return "text-orange-600";
      case "Archived": return "text-gray-600";
      default: return "text-gray-600";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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
              <h2 className="text-2xl font-semibold">Questions</h2>
              <p className="text-muted-foreground">
                Communicate with your commander and manage inquiries
              </p>
            </div>
            <Button 
              onClick={() => setQuestionModalOpen(true)}
              data-testid="button-new-question"
            >
              <i className="fas fa-plus mr-2"></i>
              New Question
            </Button>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <Tabs defaultValue="sent" className="w-full">
            <TabsList>
              <TabsTrigger value="sent">My Questions</TabsTrigger>
              <TabsTrigger value="received">Received Questions</TabsTrigger>
            </TabsList>

            <TabsContent value="sent" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Questions I've Asked</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingSent ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="text-muted-foreground mt-2">Loading questions...</p>
                    </div>
                  ) : sentQuestions && sentQuestions.length > 0 ? (
                    <div className="space-y-4">
                      {sentQuestions.map((question: any) => (
                        <div 
                          key={question.id} 
                          className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedQuestion(question);
                            setDetailModalOpen(true);
                          }}
                          data-testid={`question-card-${question.id}`}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-medium text-lg mb-1">{question.title}</h3>
                              <p className="text-muted-foreground text-sm mb-2">{question.body}</p>
                              <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                                <span>
                                  <i className="fas fa-clock mr-1"></i>
                                  {formatDate(question.createdAt)}
                                </span>
                                {question.tags && question.tags.length > 0 && (
                                  <div className="flex items-center space-x-1">
                                    <i className="fas fa-tags mr-1"></i>
                                    {question.tags.slice(0, 2).map((tag: string, index: number) => (
                                      <Badge key={index} variant="secondary" className="text-xs">
                                        {tag}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                              
                              {question.answer && (
                                <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-md">
                                  <div className="flex items-center mb-1">
                                    <i className="fas fa-reply text-green-600 mr-2"></i>
                                    <span className="text-sm font-medium text-green-800 dark:text-green-200">Commander's Answer:</span>
                                  </div>
                                  <p className="text-sm text-green-700 dark:text-green-300" data-testid={`answer-preview-${question.id}`}>
                                    {question.answer}
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-end space-y-2 ml-4">
                              <Badge className={getPriorityColor(question.priority)}>
                                {question.priority}
                              </Badge>
                              <span className={`text-sm font-medium ${getStatusColor(question.status)}`}>
                                {question.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <i className="fas fa-question-circle text-4xl text-muted-foreground mb-4"></i>
                      <h3 className="text-lg font-medium mb-2">No questions yet</h3>
                      <p className="text-muted-foreground mb-4">
                        Ask your commander about spiritual guidance, scheduling, or any concerns.
                      </p>
                      <Button onClick={() => setQuestionModalOpen(true)}>
                        Ask Your First Question
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="received" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Questions from My Members</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingReceived ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                      <p className="text-muted-foreground mt-2">Loading questions...</p>
                    </div>
                  ) : receivedQuestions && receivedQuestions.length > 0 ? (
                    <div className="space-y-4">
                      {receivedQuestions.map((question: any) => (
                        <div 
                          key={question.id} 
                          className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                          onClick={() => {
                            setSelectedQuestion(question);
                            setDetailModalOpen(true);
                          }}
                          data-testid={`received-question-card-${question.id}`}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-medium text-lg mb-1">{question.title}</h3>
                              <p className="text-muted-foreground text-sm mb-2">{question.body}</p>
                              <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                                <span>
                                  <i className="fas fa-user mr-1"></i>
                                  From Member
                                </span>
                                <span>
                                  <i className="fas fa-clock mr-1"></i>
                                  {formatDate(question.createdAt)}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end space-y-2 ml-4">
                              <Badge className={getPriorityColor(question.priority)}>
                                {question.priority}
                              </Badge>
                              <div className="flex space-x-2">
                                {(question.status === "Open" || question.status === "InProgress") && (
                                  <Button
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedQuestion(question);
                                      setResponseModalOpen(true);
                                    }}
                                    data-testid={`button-respond-${question.id}`}
                                  >
                                    Respond
                                  </Button>
                                )}
                                {question.status === "Answered" && (
                                  <Badge variant="secondary" className="text-green-600">
                                    ✓ Answered
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <i className="fas fa-inbox text-4xl text-muted-foreground mb-4"></i>
                      <h3 className="text-lg font-medium mb-2">No questions received</h3>
                      <p className="text-muted-foreground">
                        Questions from your subgroup members will appear here.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
        
      <QuestionModal 
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
      />
      
      {/* Question Detail Modal */}
      {selectedQuestion && (
        <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                <i className="fas fa-question-circle text-primary mr-2"></i>
                Question Details
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Subject</Label>
                <p className="text-lg font-medium mt-1">{selectedQuestion.title}</p>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Message</Label>
                <div className="bg-muted/50 rounded-lg p-4 mt-1">
                  <p className="whitespace-pre-wrap">{selectedQuestion.body}</p>
                </div>
              </div>

              {selectedQuestion.answer && (
                <div>
                  <Label className="text-sm font-medium">Commander's Answer</Label>
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mt-1">
                    <p className="whitespace-pre-wrap text-green-800 dark:text-green-200" data-testid="text-question-answer">
                      {selectedQuestion.answer}
                    </p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-4">
                <div>
                  <Label className="text-sm font-medium">Priority</Label>
                  <Badge className={`${getPriorityColor(selectedQuestion.priority)} mt-1`}>
                    {selectedQuestion.priority}
                  </Badge>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <span className={`text-sm font-medium ${getStatusColor(selectedQuestion.status)} block mt-1`}>
                    {selectedQuestion.status}
                  </span>
                </div>
                
                <div>
                  <Label className="text-sm font-medium">Created</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDate(selectedQuestion.createdAt)}
                  </p>
                </div>
              </div>
              
              {selectedQuestion.tags && selectedQuestion.tags.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Tags</Label>
                  <div className="flex items-center space-x-1 mt-1">
                    {selectedQuestion.tags.map((tag: string, index: number) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setDetailModalOpen(false)}
                  data-testid="button-close-question-detail"
                >
                  Close
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Question Response Modal */}
      <QuestionResponseModal
        question={selectedQuestion}
        isOpen={responseModalOpen}
        onClose={() => setResponseModalOpen(false)}
      />
      </div>
    </div>
  );
}
