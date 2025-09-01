import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const questionSchema = z.object({
  title: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Message is required"),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]),
});

type QuestionForm = z.infer<typeof questionSchema>;

export default function QuestionModal({ isOpen, onClose }: QuestionModalProps) {
  const { toast } = useToast();
  
  // Get user's subgroup info to find their commander
  const { data: subgroupInfo } = useQuery<{
    subgroup?: {
      id: string;
      name: string;
      commanderId: string;
    };
    commander?: {
      id: string;
      displayName: string;
      email: string;
    };
  }>({
    queryKey: ["/api/user/subgroup"],
  });
  
  const form = useForm<QuestionForm>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      title: "",
      body: "",
      priority: "Normal",
    },
  });

  const createQuestionMutation = useMutation({
    mutationFn: async (data: QuestionForm) => {
      if (!subgroupInfo?.commander?.id) {
        throw new Error('No commander found for your subgroup');
      }
      
      const res = await apiRequest("POST", "/api/questions", {
        title: data.title,
        body: data.body,
        priority: data.priority,
        communityId: "default",
        subgroupId: subgroupInfo.subgroup?.id || null,
        toCommanderId: subgroupInfo.commander.id,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions/received"] });
      form.reset();
      onClose();
      toast({
        title: "Question Sent",
        description: "Your question has been sent to your commander."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send question",
        variant: "destructive"
      });
    },
  });

  const onSubmit = (data: QuestionForm) => {
    createQuestionMutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <i className="fas fa-question-circle text-primary mr-2"></i>
            Ask Your Commander
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Subject</Label>
            <Input
              id="title"
              placeholder="Prayer guidance, schedule help..."
              {...form.register("title")}
              data-testid="input-question-subject"
            />
            {form.formState.errors.title && (
              <p className="text-sm text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select 
              value={form.watch("priority")} 
              onValueChange={(value) => form.setValue("priority", value as any)}
            >
              <SelectTrigger data-testid="select-question-priority">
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
          
          <div className="space-y-2">
            <Label htmlFor="body">Message</Label>
            <Textarea
              id="body"
              rows={4}
              placeholder="Describe your question or concern..."
              {...form.register("body")}
              data-testid="textarea-question-message"
            />
            {form.formState.errors.body && (
              <p className="text-sm text-destructive">
                {form.formState.errors.body.message}
              </p>
            )}
          </div>
          
          <div className="flex space-x-3">
            <Button
              type="submit"
              className="flex-1"
              disabled={createQuestionMutation.isPending}
              data-testid="button-send-question"
            >
              {createQuestionMutation.isPending ? "Sending..." : "Send Question"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={handleClose}
              data-testid="button-cancel-question"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
