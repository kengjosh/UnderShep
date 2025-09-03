import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Settings, Plus, Trash2, Eye, Edit, Save, BookOpen, Type, List, Hash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCommunityContext } from "@/hooks/use-community-context";
import { apiRequest } from "@/lib/queryClient";

interface GuidanceSection {
  id: string;
  title: string;
  content: string;
  type: 'header' | 'text' | 'list';
}

interface GuidanceEditorProps {
  onSave?: () => void;
}

export default function GuidanceEditor({ onSave }: GuidanceEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sections, setSections] = useState<GuidanceSection[]>([]);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { currentCommunity } = useCommunityContext();

  // Get current guidance content
  const { data: guidanceData } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "guidance"] : [],
    enabled: !!currentCommunity?.id && isOpen,
  });

  // Load existing content when dialog opens
  useEffect(() => {
    if (isOpen && guidanceData) {
      const content = (guidanceData as any)?.contentMarkdown;
      if (content && content.trim()) {
        // Parse existing content (HTML or markdown) into sections
        parseSectionsFromContent(content);
      } else {
        // Start with default template
        setSections(getDefaultSections());
      }
    }
  }, [isOpen, guidanceData]);

  const parseSectionsFromContent = (content: string) => {
    // Check if content is HTML or markdown
    if (content.includes('<h1') || content.includes('<h2') || content.includes('<ul')) {
      // Parse HTML content
      parseFromHtml(content);
    } else {
      // Parse markdown content
      parseFromMarkdown(content);
    }
  };

  const parseFromHtml = (html: string) => {
    // Simple HTML parsing - convert back to sections
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    const newSections: GuidanceSection[] = [];
    let sectionIndex = 1;

    // Find all h1, h2, and ul elements
    const elements = tempDiv.querySelectorAll('h1, h2, ul');
    
    elements.forEach((element) => {
      if (element.tagName === 'H1') {
        newSections.push({
          id: String(sectionIndex++),
          title: element.textContent || 'Header',
          content: getNextTextContent(element),
          type: 'header'
        });
      } else if (element.tagName === 'H2') {
        newSections.push({
          id: String(sectionIndex++),
          title: element.textContent || 'Section',
          content: getNextTextContent(element),
          type: 'text'
        });
      } else if (element.tagName === 'UL') {
        const listItems = Array.from(element.querySelectorAll('li')).map(li => `• ${li.textContent}`).join('\n');
        newSections.push({
          id: String(sectionIndex++),
          title: 'Guidelines',
          content: listItems,
          type: 'list'
        });
      }
    });

    setSections(newSections.length > 0 ? newSections : getDefaultSections());
  };

  const getNextTextContent = (element: Element): string => {
    let next = element.nextElementSibling;
    const textParts: string[] = [];
    
    while (next && !['H1', 'H2', 'UL'].includes(next.tagName)) {
      if (next.textContent) {
        textParts.push(next.textContent.trim());
      }
      next = next.nextElementSibling;
    }
    
    return textParts.join('\n').replace(/<[^>]*>/g, '').trim() || 'Enter your content here...';
  };

  const parseFromMarkdown = (markdown: string) => {
    const lines = markdown.split('\n');
    const newSections: GuidanceSection[] = [];
    let currentSection: Partial<GuidanceSection> | null = null;

    lines.forEach((line) => {
      if (line.startsWith('# ')) {
        // Save previous section
        if (currentSection) {
          newSections.push(currentSection as GuidanceSection);
        }
        // Start new header section
        currentSection = {
          id: String(newSections.length + 1),
          title: line.replace('# ', ''),
          content: '',
          type: 'header'
        };
      } else if (line.startsWith('## ')) {
        // Save previous section
        if (currentSection) {
          newSections.push(currentSection as GuidanceSection);
        }
        // Start new text section
        currentSection = {
          id: String(newSections.length + 1),
          title: line.replace('## ', ''),
          content: '',
          type: 'text'
        };
      } else if (line.trim().startsWith('•') || line.trim().startsWith('-') || line.trim().startsWith('*')) {
        if (!currentSection || currentSection.type !== 'list') {
          // Save previous section
          if (currentSection) {
            newSections.push(currentSection as GuidanceSection);
          }
          // Start new list section
          currentSection = {
            id: String(newSections.length + 1),
            title: 'Guidelines',
            content: line,
            type: 'list'
          };
        } else {
          currentSection.content += '\n' + line;
        }
      } else if (line.trim() && currentSection) {
        if (currentSection.content) {
          currentSection.content += '\n' + line;
        } else {
          currentSection.content = line;
        }
      }
    });

    // Add final section
    if (currentSection) {
      newSections.push(currentSection as GuidanceSection);
    }

    setSections(newSections.length > 0 ? newSections : getDefaultSections());
  };

  const getDefaultSections = () => [
    {
      id: '1',
      title: 'Welcome',
      content: 'Welcome to our spiritual discipline community!',
      type: 'header' as const
    },
    {
      id: '2',
      title: 'Daily Practices',
      content: '• Bible Reading\n• Prayer\n• Fasting\n• Meditation',
      type: 'list' as const
    }
  ];

  const generateMarkdown = () => {
    return sections.map(section => {
      switch (section.type) {
        case 'header':
          return `# ${section.title}\n\n${section.content}`;
        case 'text':
          return `## ${section.title}\n\n${section.content}`;
        case 'list':
          return `## ${section.title}\n\n${section.content}`;
        default:
          return `${section.content}`;
      }
    }).join('\n\n');
  };

  const convertMarkdownToHtml = (markdown: string) => {
    return markdown
      .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold text-primary mb-3">$1</h1>')
      .replace(/^## (.+)$/gm, '<h2 class="text-lg font-semibold mb-2">$1</h2>')
      .replace(/^• (.+)$/gm, '<li class="ml-4">$1</li>')
      .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
      .replace(/^\\* (.+)$/gm, '<li class="ml-4">$1</li>')
      .split('\n\n')
      .map(paragraph => {
        if (paragraph.includes('<li')) {
          return `<ul class="list-disc ml-4 space-y-1">${paragraph}</ul>`;
        }
        return paragraph.replace(/\n/g, '<br>');
      })
      .join('<div class="mb-4"></div>');
  };

  const addSection = (type: 'header' | 'text' | 'list') => {
    const newSection: GuidanceSection = {
      id: String(sections.length + 1),
      title: type === 'header' ? 'New Section' : type === 'list' ? 'Guidelines' : 'Information',
      content: type === 'list' ? '• Item 1\n• Item 2\n• Item 3' : 'Enter your content here...',
      type
    };
    setSections([...sections, newSection]);
  };

  const updateSection = (id: string, updates: Partial<GuidanceSection>) => {
    setSections(sections.map(section => 
      section.id === id ? { ...section, ...updates } : section
    ));
  };

  const deleteSection = (id: string) => {
    setSections(sections.filter(section => section.id !== id));
  };

  const moveSection = (id: string, direction: 'up' | 'down') => {
    const index = sections.findIndex(s => s.id === id);
    if ((direction === 'up' && index > 0) || (direction === 'down' && index < sections.length - 1)) {
      const newSections = [...sections];
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      [newSections[index], newSections[newIndex]] = [newSections[newIndex], newSections[index]];
      setSections(newSections);
    }
  };

  // Save guidance mutation
  const saveGuidanceMutation = useMutation({
    mutationFn: async () => {
      if (!currentCommunity?.id) throw new Error("No community selected");
      const markdown = generateMarkdown();
      const html = convertMarkdownToHtml(markdown);
      const res = await apiRequest("POST", `/api/communities/${currentCommunity.id}/guidance`, {
        contentMarkdown: html
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/communities", currentCommunity?.id, "guidance"]
      });
      toast({
        title: "Guidance Updated",
        description: "Community guidelines have been updated successfully.",
      });
      setIsOpen(false);
      onSave?.();
    },
    onError: (error: any) => {
      toast({
        title: "Save Failed", 
        description: error.message || "Failed to save guidance content",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveGuidanceMutation.mutate();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-edit-guidance">
          <Settings className="mr-2 h-4 w-4" />
          Edit Content
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Guidance Panel Editor
          </DialogTitle>
          <DialogDescription>
            Create and edit community spiritual discipline guidelines with titles, formatted text, and bullet lists.
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "edit" | "preview")} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="edit" className="flex items-center gap-2">
              <Edit className="h-4 w-4" />
              Edit
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Preview
            </TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="flex-1 overflow-hidden">
            <div className="h-96 overflow-y-auto space-y-4 pr-2">
              {/* Add Section Buttons */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Add New Section</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addSection('header')}
                    className="flex items-center gap-1"
                  >
                    <Hash className="h-3 w-3" />
                    Header
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addSection('text')}
                    className="flex items-center gap-1"
                  >
                    <Type className="h-3 w-3" />
                    Text
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => addSection('list')}
                    className="flex items-center gap-1"
                  >
                    <List className="h-3 w-3" />
                    List
                  </Button>
                </CardContent>
              </Card>

              {/* Sections */}
              {sections.map((section, index) => (
                <Card key={section.id} className="border-l-4 border-l-primary">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{section.type}</Badge>
                        <Input
                          value={section.title}
                          onChange={(e) => updateSection(section.id, { title: e.target.value })}
                          className="h-8 font-medium"
                          placeholder="Section title"
                        />
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveSection(section.id, 'up')}
                          disabled={index === 0}
                          className="h-8 w-8 p-0"
                        >
                          ↑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => moveSection(section.id, 'down')}
                          disabled={index === sections.length - 1}
                          className="h-8 w-8 p-0"
                        >
                          ↓
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteSection(section.id)}
                          className="h-8 w-8 p-0 text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Textarea
                      value={section.content}
                      onChange={(e) => updateSection(section.id, { content: e.target.value })}
                      placeholder={
                        section.type === 'list' 
                          ? "• First item\n• Second item\n• Third item"
                          : "Enter your content here..."
                      }
                      className="min-h-24 resize-none"
                      rows={section.type === 'list' ? 4 : 3}
                    />
                    {section.type === 'list' && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Use • or - to create bullet points
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="preview" className="flex-1 overflow-hidden">
            <Card className="h-96">
              <CardHeader>
                <CardTitle>Preview</CardTitle>
              </CardHeader>
              <CardContent className="h-full overflow-y-auto">
                <div className="prose prose-sm max-w-none">
                  <div dangerouslySetInnerHTML={{ 
                    __html: convertMarkdownToHtml(generateMarkdown())
                  }} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Separator />
        
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            {sections.length} section{sections.length !== 1 ? 's' : ''}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saveGuidanceMutation.isPending}
              className="bg-primary hover:bg-primary/90"
            >
              <Save className="mr-2 h-4 w-4" />
              {saveGuidanceMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}