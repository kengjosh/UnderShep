import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Users, ChevronDown, ChevronUp } from "lucide-react";

interface CommunityMembersListProps {
  members: any[] | undefined;
}

export default function CommunityMembersList({ members }: CommunityMembersListProps) {
  const [showAll, setShowAll] = useState(false);
  const maxVisible = 5;

  if (!members || members.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
        <p>No community members yet</p>
        <p className="text-sm mt-1">Members will appear here once they join</p>
      </div>
    );
  }

  const visibleMembers = showAll ? members : members.slice(0, maxVisible);
  const hasMore = members.length > maxVisible;

  return (
    <div className="space-y-4">
      {visibleMembers.map((member, index) => (
        <div
          key={member.id}
          className="p-4 rounded-xl border transition-all duration-300 hover:shadow-md bg-gradient-to-br from-muted/30 to-muted/10 border-border/30 hover:bg-muted/40"
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-muted text-muted-foreground font-bold text-sm">
              {member.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold">{member.displayName}</h3>
              <p className="text-sm text-muted-foreground">{member.role}</p>
            </div>
          </div>
        </div>
      ))}
      
      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAll(!showAll)}
            className="flex items-center gap-2"
            data-testid="toggle-members"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show {members.length - maxVisible} More
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}