import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { useCommunityContext } from "@/hooks/use-community-context";

export default function GuidancePanel() {
  const { currentCommunity } = useCommunityContext();

  // Get guidance panel content for current community
  const { data: guidancePanel, isLoading, error } = useQuery({
    queryKey: currentCommunity?.id ? ["/api/communities", currentCommunity.id, "guidance"] : [],
    enabled: !!currentCommunity?.id,
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
    retry: 2,
  });

  const defaultGuidance = [
    {
      title: "Bible Reading",
      content: "AMP Version - 1 or 2 chapters daily, reading slowly 2-3 times"
    },
    {
      title: "Fasting", 
      content: "12noon for starters, 3pm for growers (2 hrs prayer: Tongues, Precise Petition, Thanksgiving) - Philippians 4:6"
    },
    {
      title: "Morning Intimacy",
      content: "Pick your preferred time (Thanksgiving, Adoring, Worship) - Psalm 63"
    },
    {
      title: "Midnight Intercessory Prayer",
      content: "Warfare prayer for family and others - Is. 54:17, Eph. 6:11-18, 2 Cor. 10:3-5"
    }
  ];

  // Check if community has custom guidelines
  const hasCustomGuidelines = guidancePanel && 
    typeof guidancePanel === 'object' && 
    'contentMarkdown' in guidancePanel && 
    typeof (guidancePanel as any).contentMarkdown === 'string' &&
    (guidancePanel as any).contentMarkdown.trim() !== '';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <BookOpen className="w-5 h-5 text-primary mr-2" />
          Spiritual Discipline Guidelines
          {currentCommunity?.name && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              - {currentCommunity.name}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3 text-muted-foreground">Loading guidelines...</span>
          </div>
        ) : error ? (
          <div className="text-center py-8 text-muted-foreground">
            <p>Unable to load guidelines. Please refresh the page.</p>
          </div>
        ) : hasCustomGuidelines ? (
          // Show custom community guidelines - preserve all formatting
          <div 
            className="max-w-none prose prose-sm max-w-none dark:prose-invert"
            style={{ 
              lineHeight: '1.6',
              fontFamily: 'system-ui, -apple-system, sans-serif',
            }}
            dangerouslySetInnerHTML={{ 
              __html: (guidancePanel as any).contentMarkdown 
            }}
            data-testid="guidance-content"
          />
        ) : (
          // Show default guidelines only if no custom guidelines exist
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            {defaultGuidance.map((item, index) => (
              <div key={index}>
                <h4 className="font-medium text-primary mb-2">{item.title}</h4>
                <p className="text-muted-foreground">{item.content}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
