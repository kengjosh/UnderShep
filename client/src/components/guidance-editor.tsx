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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Plus, Trash2, Eye, Edit, Save, BookOpen, Type, List, Hash, Palette, AlignLeft, AlignCenter, AlignRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCommunityContext } from "@/hooks/use-community-context";
import { apiRequest } from "@/lib/queryClient";

interface GuidanceSection {
  id: string;
  title: string;
  content: string;
  type: 'header' | 'text' | 'list';
  color?: string;
  alignment?: 'left' | 'center' | 'right';
  headerSize?: 'large' | 'medium' | 'small';
  backgroundColor?: string;
  textStyle?: 'normal' | 'bold' | 'italic';
}

interface GuidanceEditorProps {
  onSave?: () => void;
}

const colorOptions = [
  { value: '#000000', label: 'Black', color: '#000000' },
  { value: '#1f2937', label: 'Dark Gray', color: '#1f2937' },
  { value: '#dc2626', label: 'Red', color: '#dc2626' },
  { value: '#ea580c', label: 'Orange', color: '#ea580c' },
  { value: '#ca8a04', label: 'Yellow', color: '#ca8a04' },
  { value: '#16a34a', label: 'Green', color: '#16a34a' },
  { value: '#2563eb', label: 'Blue', color: '#2563eb' },
  { value: '#9333ea', label: 'Purple', color: '#9333ea' },
  { value: '#c2410c', label: 'Brown', color: '#c2410c' },
];

const backgroundColors = [
  { value: 'transparent', label: 'No Background', color: 'transparent' },
  { value: '#f8fafc', label: 'Light Gray', color: '#f8fafc' },
  { value: '#fef2f2', label: 'Light Red', color: '#fef2f2' },
  { value: '#fff7ed', label: 'Light Orange', color: '#fff7ed' },
  { value: '#fefce8', label: 'Light Yellow', color: '#fefce8' },
  { value: '#f0fdf4', label: 'Light Green', color: '#f0fdf4' },
  { value: '#eff6ff', label: 'Light Blue', color: '#eff6ff' },
  { value: '#faf5ff', label: 'Light Purple', color: '#faf5ff' },
];

export default function GuidanceEditor({ onSave }: GuidanceEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sections, setSections] = useState<GuidanceSection[]>([]);
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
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
        parseSectionsFromContent(content);
      } else {
        setSections(getDefaultSections());
      }
    }
  }, [isOpen, guidanceData]);

  const parseSectionsFromContent = (content: string) => {
    try {
      // Try to parse as JSON first (new format)
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        setSections(parsed);
        return;
      }
    } catch {
      // Fall back to parsing as HTML/markdown
      parseFromHtml(content);
    }
  };

  const parseFromHtml = (html: string) => {
    // Use DOMParser for safe HTML parsing without script execution
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const tempDiv = doc.body;
    
    const newSections: GuidanceSection[] = [];
    let sectionIndex = 1;

    const elements = tempDiv.querySelectorAll('h1, h2, h3, p, ul, div[data-section]');
    
    elements.forEach((element) => {
      if (element.tagName === 'H1') {
        newSections.push({
          id: String(sectionIndex++),
          title: element.textContent || 'Header',
          content: getNextTextContent(element),
          type: 'header',
          color: (element as HTMLElement).style.color || '#000000',
          alignment: ((element as HTMLElement).style.textAlign as any) || 'left',
          headerSize: 'large'
        });
      } else if (element.tagName === 'H2') {
        newSections.push({
          id: String(sectionIndex++),
          title: element.textContent || 'Section',
          content: getNextTextContent(element),
          type: 'header',
          color: (element as HTMLElement).style.color || '#000000',
          alignment: ((element as HTMLElement).style.textAlign as any) || 'left',
          headerSize: 'medium'
        });
      } else if (element.tagName === 'H3') {
        newSections.push({
          id: String(sectionIndex++),
          title: element.textContent || 'Subsection',
          content: getNextTextContent(element),
          type: 'header',
          color: (element as HTMLElement).style.color || '#000000',
          alignment: ((element as HTMLElement).style.textAlign as any) || 'left',
          headerSize: 'small'
        });
      } else if (element.tagName === 'UL') {
        const listItems = Array.from(element.querySelectorAll('li')).map(li => li.textContent || '').join('\n');
        newSections.push({
          id: String(sectionIndex++),
          title: 'List',
          content: listItems,
          type: 'list',
          color: (element as HTMLElement).style.color || '#000000',
          alignment: ((element as HTMLElement).style.textAlign as any) || 'left'
        });
      } else if (element.tagName === 'P' || element.tagName === 'DIV') {
        newSections.push({
          id: String(sectionIndex++),
          title: 'Text Section',
          content: element.textContent || '',
          type: 'text',
          color: (element as HTMLElement).style.color || '#000000',
          alignment: ((element as HTMLElement).style.textAlign as any) || 'left',
          backgroundColor: (element as HTMLElement).style.backgroundColor || 'transparent'
        });
      }
    });

    setSections(newSections.length > 0 ? newSections : getDefaultSections());
  };

  const getNextTextContent = (element: Element): string => {
    let next = element.nextElementSibling;
    const textParts: string[] = [];
    
    while (next && !['H1', 'H2', 'H3', 'UL'].includes(next.tagName)) {
      if (next.textContent) {
        textParts.push(next.textContent.trim());
      }
      next = next.nextElementSibling;
    }
    
    return textParts.join('\n').replace(/<[^>]*>/g, '').trim() || 'Enter your content here...';
  };

  const getDefaultSections = (): GuidanceSection[] => [
    {
      id: '1',
      title: 'Spiritual Discipline Guidelines',
      content: 'Welcome to our community guidelines',
      type: 'header',
      color: '#2563eb',
      alignment: 'center',
      headerSize: 'large'
    },
    {
      id: '2',
      title: 'Bible Reading',
      content: 'AMP Version - 1 or 2 chapters daily, reading slowly 2-3 times',
      type: 'text',
      color: '#000000',
      alignment: 'left'
    },
    {
      id: '3',
      title: 'Fasting',
      content: '12noon for starters, 3pm for growers (2 hrs prayer: Tongues, Precise Petition, Thanksgiving) - Philippians 4:6',
      type: 'text',
      color: '#000000',
      alignment: 'left'
    }
  ];

  const addSection = () => {
    const newSection: GuidanceSection = {
      id: String(Date.now()),
      title: 'New Section',
      content: 'Enter your content here...',
      type: 'text',
      color: '#000000',
      alignment: 'left'
    };
    setSections(prev => [...prev, newSection]);
    setSelectedSection(newSection.id);
  };

  const removeSection = (id: string) => {
    setSections(prev => prev.filter(s => s.id !== id));
    if (selectedSection === id) {
      setSelectedSection(null);
    }
  };

  const updateSection = (id: string, updates: Partial<GuidanceSection>) => {
    setSections(prev => 
      prev.map(s => s.id === id ? { ...s, ...updates } : s)
    );
  };

  const generateHtml = () => {
    return sections.map(section => {
      const style = {
        color: section.color || '#000000',
        textAlign: section.alignment || 'left',
        backgroundColor: section.backgroundColor || 'transparent',
        fontWeight: section.textStyle === 'bold' ? 'bold' : 'normal',
        fontStyle: section.textStyle === 'italic' ? 'italic' : 'normal',
        padding: section.backgroundColor !== 'transparent' ? '12px' : '0',
        marginBottom: '16px'
      };

      if (section.type === 'header') {
        const headerTag = section.headerSize === 'large' ? 'h1' : 
                         section.headerSize === 'small' ? 'h3' : 'h2';
        const fontSize = section.headerSize === 'large' ? '2rem' : 
                        section.headerSize === 'small' ? '1.25rem' : '1.5rem';
        
        return `<${headerTag} style="color: ${section.color}; text-align: ${section.alignment}; font-size: ${fontSize}; margin-bottom: 8px;">${section.title}</${headerTag}>
${section.content ? `<p style="color: ${section.color}; text-align: ${section.alignment}; background-color: ${section.backgroundColor || 'transparent'}; padding: ${section.backgroundColor !== 'transparent' ? '8px' : '0'}; font-weight: ${section.textStyle === 'bold' ? 'bold' : 'normal'}; font-style: ${section.textStyle === 'italic' ? 'italic' : 'normal'};">${section.content}</p>` : ''}`;
      } else if (section.type === 'list') {
        const items = section.content.split('\n').filter(line => line.trim()).map(item => 
          `<li style="margin-bottom: 4px;">${item.replace(/^[•\-\*]\s*/, '')}</li>`
        ).join('');
        return `<div style="text-align: ${section.alignment}; background-color: ${section.backgroundColor || 'transparent'}; padding: ${section.backgroundColor !== 'transparent' ? '12px' : '0'};">
<h3 style="color: ${section.color}; margin-bottom: 8px;">${section.title}</h3>
<ul style="color: ${section.color}; margin-left: ${section.alignment === 'center' ? '0' : '20px'}; list-style-type: ${section.alignment === 'center' ? 'none' : 'disc'};">${items}</ul></div>`;
      } else {
        return `<div style="text-align: ${section.alignment}; background-color: ${section.backgroundColor || 'transparent'}; padding: ${section.backgroundColor !== 'transparent' ? '12px' : '0'};">
<h3 style="color: ${section.color}; margin-bottom: 8px;">${section.title}</h3>
<p style="color: ${section.color}; font-weight: ${section.textStyle === 'bold' ? 'bold' : 'normal'}; font-style: ${section.textStyle === 'italic' ? 'italic' : 'normal'};">${section.content}</p></div>`;
      }
    }).join('\n\n');
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!currentCommunity?.id) throw new Error("No community selected");
      
      // Save both the structured data and rendered HTML
      const contentData = {
        sections: sections,  // Store structured data for editing
        contentMarkdown: generateHtml()  // Store rendered HTML for display
      };
      
      const res = await apiRequest("POST", `/api/communities/${currentCommunity.id}/guidance`, contentData);
      return await res.json();
    },
    onSuccess: () => {
      if (currentCommunity?.id) {
        queryClient.invalidateQueries({ 
          queryKey: ["/api/communities", currentCommunity.id, "guidance"] 
        });
      }
      toast({
        title: "Guidelines Saved",
        description: "Your spiritual discipline guidelines have been updated successfully",
      });
      setIsOpen(false);
      if (onSave) onSave();
    },
    onError: (error: any) => {
      toast({
        title: "Save Failed", 
        description: error.message || "Failed to save guidance content",
        variant: "destructive",
      });
    },
  });

  const ColorPicker = ({ value, onChange, label }: { value: string; onChange: (color: string) => void; label: string }) => (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex items-center space-x-2">
        <div 
          className="w-8 h-8 rounded border-2 border-gray-300 cursor-pointer"
          style={{ backgroundColor: value }}
          onClick={() => {
            // Simple color picker - cycle through predefined colors
            const currentIndex = colorOptions.findIndex(c => c.value === value);
            const nextIndex = (currentIndex + 1) % colorOptions.length;
            onChange(colorOptions[nextIndex].value);
          }}
        />
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {colorOptions.map(color => (
              <SelectItem key={color.value} value={color.value}>
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-4 h-4 rounded border"
                    style={{ backgroundColor: color.color }}
                  />
                  <span>{color.label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );

  const BackgroundPicker = ({ value, onChange }: { value: string; onChange: (color: string) => void }) => (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Background</Label>
      <Select value={value || 'transparent'} onValueChange={onChange}>
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {backgroundColors.map(bg => (
            <SelectItem key={bg.value} value={bg.value}>
              <div className="flex items-center space-x-2">
                <div 
                  className="w-4 h-4 rounded border"
                  style={{ backgroundColor: bg.color }}
                />
                <span>{bg.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  const selectedSectionData = sections.find(s => s.id === selectedSection);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2"
          data-testid="button-edit-guidelines"
        >
          <Settings className="h-4 w-4" />
          Edit Guidelines
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-7xl w-[95vw] h-[95vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Spiritual Discipline Guidelines Editor</DialogTitle>
          <DialogDescription>
            Create beautiful, formatted guidelines for your community
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "edit" | "preview")} className="flex-1 flex flex-col min-h-0">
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

          <TabsContent value="edit" className="flex-1 flex gap-4 mt-4 min-h-0 overflow-hidden">
            {/* Left Panel - Section List */}
            <div className="w-1/3 min-w-[320px] space-y-4 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Sections</h3>
                <Button 
                  size="sm" 
                  onClick={addSection}
                  className="gap-2"
                  data-testid="button-add-section"
                >
                  <Plus className="h-4 w-4" />
                  Add Section
                </Button>
              </div>

              <div className="space-y-2 flex-1 overflow-y-auto min-h-0">
                {sections.map((section, index) => (
                  <Card 
                    key={section.id}
                    className={`cursor-pointer transition-colors ${selectedSection === section.id ? 'ring-2 ring-blue-500' : ''}`}
                    onClick={() => setSelectedSection(section.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {section.type === 'header' && <Hash className="h-4 w-4" />}
                          {section.type === 'text' && <Type className="h-4 w-4" />}
                          {section.type === 'list' && <List className="h-4 w-4" />}
                          <span 
                            className="font-medium text-sm"
                            style={{ color: section.color }}
                          >
                            {section.title}
                          </span>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSection(section.id);
                          }}
                          className="h-8 w-8 p-0"
                          data-testid={`button-remove-section-${section.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 truncate">
                        {section.content.slice(0, 50)}...
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Right Panel - Section Editor */}
            <div className="flex-1 space-y-4 overflow-y-auto min-h-0">
              {selectedSectionData ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Edit className="h-5 w-5" />
                      Edit Section
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Section Type */}
                    <div className="space-y-2">
                      <Label>Section Type</Label>
                      <Select
                        value={selectedSectionData.type}
                        onValueChange={(type: 'header' | 'text' | 'list') => 
                          updateSection(selectedSection!, { type })
                        }
                      >
                        <SelectTrigger data-testid="select-section-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="header">Header</SelectItem>
                          <SelectItem value="text">Text Block</SelectItem>
                          <SelectItem value="list">List</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Title */}
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        value={selectedSectionData.title}
                        onChange={(e) => updateSection(selectedSection!, { title: e.target.value })}
                        placeholder="Section title"
                        data-testid="input-section-title"
                      />
                    </div>

                    {/* Content */}
                    <div className="space-y-2">
                      <Label>Content</Label>
                      <Textarea
                        value={selectedSectionData.content}
                        onChange={(e) => updateSection(selectedSection!, { content: e.target.value })}
                        placeholder="Enter your content..."
                        rows={6}
                        data-testid="textarea-section-content"
                      />
                    </div>

                    {/* Formatting Options */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Text Color */}
                      <ColorPicker
                        value={selectedSectionData.color || '#000000'}
                        onChange={(color) => updateSection(selectedSection!, { color })}
                        label="Text Color"
                      />

                      {/* Background Color */}
                      <BackgroundPicker
                        value={selectedSectionData.backgroundColor || 'transparent'}
                        onChange={(backgroundColor) => updateSection(selectedSection!, { backgroundColor })}
                      />

                      {/* Alignment */}
                      <div className="space-y-2">
                        <Label>Text Alignment</Label>
                        <div className="flex gap-1">
                          {['left', 'center', 'right'].map(align => (
                            <Button
                              key={align}
                              size="sm"
                              variant={selectedSectionData.alignment === align ? 'default' : 'outline'}
                              onClick={() => updateSection(selectedSection!, { alignment: align as any })}
                              className="flex-1"
                              data-testid={`button-align-${align}`}
                            >
                              {align === 'left' && <AlignLeft className="h-4 w-4" />}
                              {align === 'center' && <AlignCenter className="h-4 w-4" />}
                              {align === 'right' && <AlignRight className="h-4 w-4" />}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Header Size (only for headers) */}
                      {selectedSectionData.type === 'header' && (
                        <div className="space-y-2">
                          <Label>Header Size</Label>
                          <Select
                            value={selectedSectionData.headerSize || 'medium'}
                            onValueChange={(size: 'large' | 'medium' | 'small') => 
                              updateSection(selectedSection!, { headerSize: size })
                            }
                          >
                            <SelectTrigger data-testid="select-header-size">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="large">Large</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="small">Small</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      )}

                      {/* Text Style */}
                      <div className="space-y-2">
                        <Label>Text Style</Label>
                        <Select
                          value={selectedSectionData.textStyle || 'normal'}
                          onValueChange={(textStyle: 'normal' | 'bold' | 'italic') => 
                            updateSection(selectedSection!, { textStyle })
                          }
                        >
                          <SelectTrigger data-testid="select-text-style">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="bold">Bold</SelectItem>
                            <SelectItem value="italic">Italic</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="flex items-center justify-center h-64 text-gray-500">
                    <div className="text-center space-y-2">
                      <BookOpen className="h-12 w-12 mx-auto opacity-50" />
                      <p>Select a section to edit or add a new one</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="preview" className="flex-1 mt-4 min-h-0 overflow-y-auto">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  className="prose max-w-none min-h-96 p-4 border rounded-lg bg-white"
                  dangerouslySetInnerHTML={{ __html: generateHtml() }}
                  data-testid="preview-content"
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button 
            variant="outline" 
            onClick={() => setIsOpen(false)}
            data-testid="button-cancel-edit"
          >
            Cancel
          </Button>
          <Button 
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            data-testid="button-save-guidelines"
          >
            {saveMutation.isPending ? (
              <>
                <Save className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Guidelines
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}