import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";

interface Community {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
}

interface Membership {
  id: string;
  roles: string[];
  community: Community;
}

interface CommunityContext {
  currentCommunity: Community | null;
  currentRoles: string[];
  memberships: Membership[];
  isLoading: boolean;
  switchCommunity: (communityId: string) => void;
  hasRole: (roles: string[]) => boolean;
  isAdmin: boolean;
  isCommander: boolean;
  isMember: boolean;
}

export function useCommunityContext(): CommunityContext {
  const [currentCommunityId, setCurrentCommunityId] = useState<string>(() => {
    return localStorage.getItem('currentCommunityId') || '';
  });

  // Get user's memberships
  const { data: memberships = [], isLoading } = useQuery<Membership[]>({
    queryKey: ["/api/memberships"],
  });

  // Find current membership and community
  const currentMembership = memberships.find(m => m.community.id === currentCommunityId) || memberships[0];
  const currentCommunity = currentMembership?.community || null;
  const currentRoles = currentMembership?.roles || [];

  // Auto-select first community if none selected
  useEffect(() => {
    if (!currentCommunityId && memberships.length > 0) {
      const firstCommunityId = memberships[0].community.id;
      setCurrentCommunityId(firstCommunityId);
      localStorage.setItem('currentCommunityId', firstCommunityId);
    }
  }, [currentCommunityId, memberships]);

  // Switch community function
  const switchCommunity = useCallback((communityId: string) => {
    setCurrentCommunityId(communityId);
    localStorage.setItem('currentCommunityId', communityId);
    // Reload page to refresh all data for new community
    window.location.reload();
  }, []);

  // Role checking functions - ONLY for current community
  const hasRole = useCallback((roles: string[]) => {
    return roles.some(role => currentRoles.includes(role));
  }, [currentRoles]);

  const isAdmin = hasRole(['SuperAdmin', 'InstitutionAdmin', 'CommunityModerator']);
  const isCommander = hasRole(['Commander']) || isAdmin;
  const isMember = hasRole(['Member']) || isCommander;

  return {
    currentCommunity,
    currentRoles,
    memberships,
    isLoading,
    switchCommunity,
    hasRole,
    isAdmin,
    isCommander,
    isMember,
  };
}