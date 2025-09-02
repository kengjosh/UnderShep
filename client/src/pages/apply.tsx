import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import logoImage from "@assets/9461d274-5720-43b0-a513-05fc6adb112a_1756598006326.png";
import { Send, BookOpen, Clock, Sunrise, Moon, Brain, Mountain, Footprints, UserCheck, BookCheck, VolumeX } from "lucide-react";

export default function Apply() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    disciplineTargets: {
      bibleReading: "",
      fasting: "",
      morningIntimacy: "",
      midnightPrayer: "",
      meditation: "",
      monthlyRetreat: "",
      prayerWalk: "",
      evangelism: "",
      completionOfNewTestament: "",
      silenceHour: ""
    }
  });
  
  const { toast } = useToast();

  // Get community info to show which community they're applying to
  const { data: communityInfo } = useQuery({
    queryKey: ["/api/communities/info"],
    retry: false
  });

  // Submit application
  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/member-applications", {
        name: formData.name,
        email: formData.email,
        message: formData.message,
        disciplineTargets: formData.disciplineTargets,
        communityId: "default" // Apply to default community for now
      });
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Welcome Message Sent!",
        description: "Thank you for sharing! Our community leaders will reach out to welcome you soon.",
      });
      // Reset form
      setFormData({
        name: "",
        email: "",
        message: "",
        disciplineTargets: {
          bibleReading: "",
          fasting: "",
          morningIntimacy: "",
          midnightPrayer: "",
          meditation: "",
          monthlyRetreat: "Required - One day monthly",
          prayerWalk: "",
          evangelism: "",
          completionOfNewTestament: "",
          silenceHour: "Required - 1 hour weekly"
        }
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDisciplineChange = (discipline: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      disciplineTargets: {
        ...prev.disciplineTargets,
        [discipline]: value
      }
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      toast({
        title: "Required Fields",
        description: "Please fill in your name and email address.",
        variant: "destructive",
      });
      return;
    }
    submitMutation.mutate();
  };

  const disciplineConfig = {
    bibleReading: { 
      icon: BookOpen, 
      label: "Bible Reading", 
      placeholder: "e.g., 2 chapters daily",
      description: "Daily Bible reading commitment"
    },
    fasting: { 
      icon: Clock, 
      label: "Fasting", 
      placeholder: "e.g., Once weekly",
      description: "Regular fasting practice"
    },
    morningIntimacy: { 
      icon: Sunrise, 
      label: "Morning Intimacy", 
      placeholder: "e.g., 30 minutes daily",
      description: "Morning prayer and worship time"
    },
    midnightPrayer: { 
      icon: Moon, 
      label: "Midnight Prayer", 
      placeholder: "e.g., 15 minutes nightly",
      description: "Late night prayer sessions"
    },
    meditation: { 
      icon: Brain, 
      label: "Meditation", 
      placeholder: "e.g., 20 minutes daily",
      description: "Contemplative meditation practice"
    },
    monthlyRetreat: { 
      icon: Mountain, 
      label: "Monthly Retreat (Required)", 
      placeholder: "Required - One day monthly",
      description: "Monthly spiritual retreat - Required for all members",
      required: true
    },
    prayerWalk: { 
      icon: Footprints, 
      label: "Prayer Walk", 
      placeholder: "e.g., 3 times weekly",
      description: "Walking prayer sessions"
    },
    evangelism: { 
      icon: UserCheck, 
      label: "Evangelism", 
      placeholder: "e.g., Weekly outreach",
      description: "Sharing faith with others"
    },
    completionOfNewTestament: { 
      icon: BookCheck, 
      label: "New Testament Study", 
      placeholder: "e.g., Complete in 6 months",
      description: "New Testament completion goal"
    },
    silenceHour: { 
      icon: VolumeX, 
      label: "Silence Hour (Required)", 
      placeholder: "Required - 1 hour weekly",
      description: "Silent contemplation time - Required for all members",
      required: true
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="bg-white dark:bg-card border-b border-border px-4 py-6">
        <div className="max-w-4xl mx-auto flex items-center justify-center">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
              <img 
                src={logoImage} 
                alt="UnderShep Logo" 
                className="w-10 h-10 object-contain"
              />
            </div>
            <div className="text-center">
              <h1 className="font-bold text-2xl bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">UnderShep</h1>
              <p className="text-sm text-muted-foreground">Faith Journey Community</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Welcome to Our Community</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We'd love to get to know you! Share a bit about yourself and your spiritual journey so we can welcome you into {communityInfo?.name || "our faith-based accountability community"}.
            </p>
          </div>

          {/* Application Form */}
          <Card className="border-0 shadow-xl bg-gradient-to-br from-card/80 to-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Send className="mr-3 h-6 w-6 text-primary" />
                Tell Us About Yourself
              </CardTitle>
              <CardDescription>
                Share your story and let us know about your spiritual discipline commitments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Personal Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        placeholder="Enter your full name"
                        required
                        data-testid="input-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        placeholder="Enter your email address"
                        required
                        data-testid="input-email"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message (Optional)</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => handleInputChange("message", e.target.value)}
                      placeholder="Tell us why you'd like to join our community and about your faith journey..."
                      rows={4}
                      data-testid="input-message"
                    />
                  </div>
                </div>

                {/* Discipline Targets */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Your Spiritual Discipline Journey</h3>
                    <p className="text-sm text-muted-foreground">
                      Tell us about your spiritual discipline commitments. This helps us understand where you are in your journey and how we can best support and encourage you.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(disciplineConfig).map(([key, config]) => {
                      const IconComponent = config.icon;
                      return (
                        <div key={key} className="space-y-3 p-4 rounded-lg border bg-muted/20">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                              <IconComponent className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <Label className="font-medium">{config.label}</Label>
                              <p className="text-xs text-muted-foreground">{config.description}</p>
                            </div>
                          </div>
                          <Input
                            value={formData.disciplineTargets[key as keyof typeof formData.disciplineTargets]}
                            onChange={(e) => handleDisciplineChange(key, e.target.value)}
                            placeholder={config.placeholder}
                            disabled={config.required}
                            className={config.required ? "bg-muted/50 text-muted-foreground" : ""}
                            data-testid={`input-${key}`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-center pt-6">
                  <Button
                    type="submit"
                    size="lg"
                    disabled={submitMutation.isPending}
                    className="bg-primary hover:bg-primary/90 px-8"
                    data-testid="button-submit"
                  >
                    <Send className="mr-2 h-5 w-5" />
                    {submitMutation.isPending ? "Sending..." : "Join Our Community"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center text-sm text-muted-foreground">
            <p>
              By submitting this application, you agree to participate in our community with respect and commitment to spiritual growth.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}