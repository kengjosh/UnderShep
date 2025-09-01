import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft, 
  BookOpen, 
  Users, 
  Settings, 
  MessageSquare,
  Heart,
  Clock,
  Mountain,
  Sunrise,
  Brain,
  Footprints,
  VolumeX,
  UserCheck,
  Shield
} from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SetupStep {
  id: string;
  title: string;
  description: string;
  icon: any;
  completed: boolean;
}

interface DisciplineTemplate {
  key: string;
  label: string;
  unit: string;
  isNumeric: boolean;
  isDailyGrid: boolean;
  description: string;
  icon: any;
}

const PRESET_DISCIPLINES: DisciplineTemplate[] = [
  {
    key: 'bible_reading',
    label: 'Bible Reading',
    unit: 'chapters',
    isNumeric: true,
    isDailyGrid: true,
    description: 'Track daily Bible reading progress',
    icon: BookOpen
  },
  {
    key: 'prayer',
    label: 'Prayer Time',
    unit: 'minutes',
    isNumeric: true,
    isDailyGrid: true,
    description: 'Record time spent in prayer',
    icon: Heart
  },
  {
    key: 'meditation',
    label: 'Meditation',
    unit: 'minutes',
    isNumeric: true,
    isDailyGrid: true,
    description: 'Mindful reflection and contemplation',
    icon: Brain
  },
  {
    key: 'fasting',
    label: 'Fasting',
    unit: 'type',
    isNumeric: false,
    isDailyGrid: true,
    description: 'Track fasting practices and types',
    icon: VolumeX
  },
  {
    key: 'worship',
    label: 'Worship & Praise',
    unit: 'minutes',
    isNumeric: true,
    isDailyGrid: true,
    description: 'Time spent in worship and praise',
    icon: Sunrise
  },
  {
    key: 'evangelism',
    label: 'Evangelism',
    unit: 'people',
    isNumeric: true,
    isDailyGrid: true,
    description: 'Share faith with others',
    icon: UserCheck
  },
  {
    key: 'service',
    label: 'Acts of Service',
    unit: 'activities',
    isNumeric: true,
    isDailyGrid: true,
    description: 'Serving others in love',
    icon: Heart
  },
  {
    key: 'fellowship',
    label: 'Fellowship',
    unit: 'gatherings',
    isNumeric: true,
    isDailyGrid: true,
    description: 'Connect with fellow believers',
    icon: Users
  },
];

export default function CommunitySetup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Get community ID from URL params
  const communityId = new URLSearchParams(window.location.search).get('community');
  
  const [currentStep, setCurrentStep] = useState(1);
  const [setupData, setSetupData] = useState({
    // Step 2: Disciplines
    selectedDisciplines: [] as string[],
    customDisciplines: [] as DisciplineTemplate[],
    
    // Step 3: Guidance
    guidanceContent: '',
    
    // Step 4: Structure
    enableSubgroups: true,
    defaultSubgroupName: 'Alpha Group',
  });

  const steps: SetupStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to Your Community',
      description: 'Set up your faith community step by step',
      icon: Shield,
      completed: false
    },
    {
      id: 'disciplines',
      title: 'Choose Spiritual Disciplines',
      description: 'Select which practices your community will track',
      icon: BookOpen,
      completed: false
    },
    {
      id: 'guidance',
      title: 'Community Guidance',
      description: 'Create welcome message and guidelines',
      icon: MessageSquare,
      completed: false
    },
    {
      id: 'structure',
      title: 'Community Structure',
      description: 'Set up subgroups and organization',
      icon: Users,
      completed: false
    },
    {
      id: 'complete',
      title: 'Launch Community',
      description: 'Review and launch your community',
      icon: CheckCircle,
      completed: false
    }
  ];

  // Save discipline templates
  const saveDisciplinesMutation = useMutation({
    mutationFn: async (disciplines: DisciplineTemplate[]) => {
      const res = await apiRequest('POST', `/api/communities/${communityId}/discipline-templates`, {
        templates: disciplines.map((d, index) => ({
          key: d.key,
          label: d.label,
          unit: d.unit,
          isNumeric: d.isNumeric,
          isDailyGrid: d.isDailyGrid,
          order: index + 1
        }))
      });
      return res.json();
    }
  });

  // Save guidance content
  const saveGuidanceMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest('POST', `/api/communities/${communityId}/guidance`, {
        contentMarkdown: content
      });
      return res.json();
    }
  });

  // Complete setup
  const completeSetupMutation = useMutation({
    mutationFn: async () => {
      // Mark community as configured
      const res = await apiRequest('PUT', `/api/communities/${communityId}`, {
        setupCompleted: true
      });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Community setup complete!",
        description: "Your community is ready for members.",
      });
      setLocation('/');
    }
  });

  const handleNext = async () => {
    if (currentStep === 2) {
      // Save selected disciplines
      const selectedTemplates = PRESET_DISCIPLINES.filter(d => 
        setupData.selectedDisciplines.includes(d.key)
      ).concat(setupData.customDisciplines);
      
      if (selectedTemplates.length === 0) {
        toast({
          title: "Select at least one discipline",
          description: "Your community needs at least one spiritual discipline to track.",
          variant: "destructive"
        });
        return;
      }
      
      await saveDisciplinesMutation.mutateAsync(selectedTemplates);
    }
    
    if (currentStep === 3) {
      // Save guidance content
      await saveGuidanceMutation.mutateAsync(setupData.guidanceContent);
    }
    
    if (currentStep === 5) {
      // Complete setup
      await completeSetupMutation.mutateAsync();
      return;
    }
    
    setCurrentStep(prev => Math.min(prev + 1, steps.length));
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const toggleDiscipline = (disciplineKey: string) => {
    setSetupData(prev => ({
      ...prev,
      selectedDisciplines: prev.selectedDisciplines.includes(disciplineKey)
        ? prev.selectedDisciplines.filter(k => k !== disciplineKey)
        : [...prev.selectedDisciplines, disciplineKey]
    }));
  };

  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;

  if (!communityId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6">
            <p>Invalid community setup link. Please create a community first.</p>
            <Button onClick={() => setLocation('/community-access')} className="mt-4">
              Go to Community Access
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container max-w-4xl mx-auto py-8 px-4">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Community Setup</h1>
          <p className="text-muted-foreground">Let's configure your faith community step by step</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium">Step {currentStep} of {steps.length}</span>
            <span className="text-sm text-muted-foreground">{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <Card className="border-0 shadow-xl">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                {steps[currentStep - 1] && (() => {
                  const StepIcon = steps[currentStep - 1].icon;
                  return <StepIcon className="w-8 h-8 text-primary" />;
                })()}
              </div>
            </div>
            <CardTitle className="text-2xl">{steps[currentStep - 1]?.title}</CardTitle>
            <p className="text-muted-foreground">{steps[currentStep - 1]?.description}</p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Step 1: Welcome */}
            {currentStep === 1 && (
              <div className="text-center space-y-6">
                <div className="space-y-4">
                  <p className="text-lg">Welcome to your new community setup!</p>
                  <p className="text-muted-foreground">
                    We'll help you configure everything your faith community needs to thrive. 
                    This process will take just a few minutes and you can always change these settings later.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <BookOpen className="w-8 h-8 text-primary mb-2" />
                    <h3 className="font-semibold">Spiritual Disciplines</h3>
                    <p className="text-sm text-muted-foreground">Choose what practices your community will track</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <MessageSquare className="w-8 h-8 text-primary mb-2" />
                    <h3 className="font-semibold">Community Guidelines</h3>
                    <p className="text-sm text-muted-foreground">Create welcome messages and guidance</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <Users className="w-8 h-8 text-primary mb-2" />
                    <h3 className="font-semibold">Structure</h3>
                    <p className="text-sm text-muted-foreground">Set up subgroups and organization</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-primary mb-2" />
                    <h3 className="font-semibold">Launch</h3>
                    <p className="text-sm text-muted-foreground">Review and activate your community</p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Disciplines */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Choose Spiritual Disciplines</h3>
                  <p className="text-muted-foreground mb-6">
                    Select which spiritual practices your community members will track daily. 
                    You can customize these later in your admin panel.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PRESET_DISCIPLINES.map((discipline) => (
                    <div 
                      key={discipline.key}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        setupData.selectedDisciplines.includes(discipline.key)
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => toggleDiscipline(discipline.key)}
                    >
                      <div className="flex items-start space-x-3">
                        <Checkbox 
                          checked={setupData.selectedDisciplines.includes(discipline.key)}
                          onChange={() => toggleDiscipline(discipline.key)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <discipline.icon className="w-4 h-4 text-primary" />
                            <h4 className="font-medium">{discipline.label}</h4>
                            <Badge variant="secondary" className="text-xs">
                              {discipline.unit}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {discipline.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="text-center pt-4">
                  <p className="text-sm text-muted-foreground">
                    Selected: {setupData.selectedDisciplines.length} disciplines
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Guidance */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Community Guidance</h3>
                  <p className="text-muted-foreground mb-6">
                    Create a welcome message and guidelines for your community members. 
                    This will be the first thing they see when they join.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <Label htmlFor="guidance-content">Welcome Message & Guidelines</Label>
                  <Textarea
                    id="guidance-content"
                    placeholder="Welcome to our faith community! Here are some guidelines to help you get started..."
                    value={setupData.guidanceContent}
                    onChange={(e) => setSetupData(prev => ({ ...prev, guidanceContent: e.target.value }))}
                    rows={10}
                    className="min-h-[200px]"
                  />
                  <p className="text-sm text-muted-foreground">
                    You can use Markdown formatting. Leave blank to use a default welcome message.
                  </p>
                </div>
              </div>
            )}

            {/* Step 4: Structure */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Community Structure</h3>
                  <p className="text-muted-foreground mb-6">
                    Configure how your community will be organized. You can create subgroups 
                    to better manage accountability and mentorship.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="enable-subgroups"
                      checked={setupData.enableSubgroups}
                      onCheckedChange={(checked) => 
                        setSetupData(prev => ({ ...prev, enableSubgroups: checked as boolean }))
                      }
                    />
                    <Label htmlFor="enable-subgroups">Enable subgroups for better organization</Label>
                  </div>
                  
                  {setupData.enableSubgroups && (
                    <div className="pl-6 space-y-4">
                      <div>
                        <Label htmlFor="default-subgroup">Default subgroup name</Label>
                        <Input
                          id="default-subgroup"
                          value={setupData.defaultSubgroupName}
                          onChange={(e) => setSetupData(prev => ({ 
                            ...prev, 
                            defaultSubgroupName: e.target.value 
                          }))}
                          placeholder="Alpha Group"
                        />
                        <p className="text-sm text-muted-foreground mt-1">
                          We'll create this subgroup to get you started. You can add more later.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 5: Complete */}
            {currentStep === 5 && (
              <div className="text-center space-y-6">
                <div className="space-y-4">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                  <h3 className="text-xl font-semibold">Ready to Launch!</h3>
                  <p className="text-muted-foreground">
                    Your community is configured and ready for members. Here's what we've set up:
                  </p>
                </div>
                
                <div className="bg-muted/50 p-6 rounded-lg text-left space-y-3">
                  <div className="flex items-center space-x-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span className="font-medium">
                      {setupData.selectedDisciplines.length} spiritual disciplines selected
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    <span className="font-medium">
                      {setupData.guidanceContent ? 'Custom guidance content' : 'Default welcome message'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="font-medium">
                      {setupData.enableSubgroups ? 'Subgroups enabled' : 'Simple structure'}
                    </span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground">
                  You can always modify these settings later in your admin panel.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button 
            variant="outline" 
            onClick={handlePrevious}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          
          <Button 
            onClick={handleNext}
            disabled={
              saveDisciplinesMutation.isPending || 
              saveGuidanceMutation.isPending || 
              completeSetupMutation.isPending
            }
          >
            {currentStep === steps.length ? (
              completeSetupMutation.isPending ? 'Launching...' : 'Launch Community'
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}