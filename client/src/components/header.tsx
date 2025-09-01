import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Menu, User, Bell, LogOut, Home, Calendar, MessageCircle, CalendarDays, Users, BarChart, Settings, Check, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import logoImage from "@assets/9461d274-5720-43b0-a513-05fc6adb112a_1756598006326.png";

export default function Header() {
  const { user, logoutMutation } = useAuth();
  const [location, setLocation] = useLocation();
  const [isNavOpen, setIsNavOpen] = useState(false);
  
  // Get notifications (questions + meetings)
  const { data: questions } = useQuery<any[]>({
    queryKey: ["/api/questions"],
  });
  
  const { data: meetings } = useQuery<any[]>({
    queryKey: ["/api/meetings"],
  });
  
  const { data: memberships } = useQuery<any[]>({
    queryKey: ["/api/memberships"],
  });
  
  // Calculate total notifications
  const unreadQuestions = questions?.filter(q => q.status === 'pending')?.length || 0;
  const upcomingMeetings = meetings?.filter(m => new Date(m.startsAt) > new Date())?.length || 0;
  const totalNotifications = unreadQuestions + upcomingMeetings;

  const navigation = [
    { name: "Dashboard", href: "/", icon: Home },
    { name: "My Tracking", href: "/tracking", icon: Calendar },
    { name: "Questions", href: "/questions", icon: MessageCircle },
    { name: "Meetings", href: "/meetings", icon: CalendarDays },
    { name: "My Subgroup", href: "/my-subgroup", icon: Users },
    { name: "Reports", href: "/reports", icon: BarChart },
    { name: "Admin", href: "/admin", icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === "/") {
      return location === "/";
    }
    return location.startsWith(href);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleNavigation = (href: string) => {
    setLocation(href);
    setIsNavOpen(false);
  };

  return (
    <div className="w-full sticky top-0 z-50">
      {/* Main Header */}
      <header className="bg-white dark:bg-card border-b border-border px-2 sm:px-4 py-3 backdrop-blur-sm bg-white/95 dark:bg-card/95">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Left - Mobile Menu */}
          <div className="flex items-center">
            <Sheet open={isNavOpen} onOpenChange={setIsNavOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="mr-3"
                  data-testid="button-mobile-menu"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigation Menu</SheetTitle>
                </SheetHeader>
                
                <div className="flex flex-col h-full bg-gradient-to-b from-card to-card/50">
                  {/* Logo in mobile nav */}
                  <div className="p-6 border-b border-border/50">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                        <img 
                          src={logoImage} 
                          alt="UnderShep Logo" 
                          className="w-10 h-10 object-contain"
                        />
                      </div>
                      <div>
                        <h1 className="font-bold text-xl bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">UnderShep</h1>
                        <p className="text-sm text-muted-foreground">Faith Journey</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Navigation */}
                  <nav className="flex-1 p-4 space-y-2">
                    {navigation.map((item) => (
                      <button
                        key={item.name}
                        onClick={() => handleNavigation(item.href)}
                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all ${
                          isActive(item.href)
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                        }`}
                        data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="font-medium">{item.name}</span>
                        {item.name === "Questions" && totalNotifications > 0 && (
                          <span className="ml-auto bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs animate-pulse">
                            {totalNotifications}
                          </span>
                        )}
                      </button>
                    ))}
                  </nav>

                  {/* User Profile in mobile nav */}
                  <div className="p-4 border-t border-border/50">
                    {user && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center text-sm font-semibold text-primary border border-primary/20">
                            {getInitials(user.displayName)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{user.displayName}</p>
                            <p className="text-xs text-muted-foreground">Member</p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => logoutMutation.mutate()}
                          className="text-muted-foreground hover:text-destructive"
                          data-testid="button-logout"
                        >
                          <LogOut className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>

          {/* Center - Brand Logo */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
              <img 
                src={logoImage} 
                alt="UnderShep Logo" 
                className="w-6 h-6 sm:w-8 sm:h-8 object-contain"
              />
            </div>
            <div className="text-center hidden sm:block">
              <h1 className="font-bold text-lg sm:text-xl tracking-wide">UnderShep</h1>
            </div>
            <div className="text-center sm:hidden">
              <h1 className="font-bold text-lg tracking-wide">UnderShep</h1>
            </div>
          </div>

          {/* Right - Action Icons */}
          <div className="flex items-center space-x-1 sm:space-x-2">
            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  data-testid="button-user-profile"
                >
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="p-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center text-sm font-semibold text-primary">
                      {user ? getInitials(user.displayName) : "??"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" data-testid="text-user-name">
                        {user?.displayName || "Unknown User"}
                      </p>
                      <p className="text-xs text-muted-foreground" data-testid="text-user-role">
                        {memberships?.[0]?.roles?.includes('SuperAdmin') ? 'SuperAdmin' :
                         memberships?.[0]?.roles?.includes('InstitutionAdmin') ? 'Institution Admin' :
                         memberships?.[0]?.roles?.includes('CommunityModerator') ? 'Community Moderator' :
                         memberships?.[0]?.roles?.includes('Commander') ? 'Commander' : 'Member'}
                      </p>
                    </div>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation("/profile")}>
                  <User className="w-4 h-4 mr-2" />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/community-access")}>
                  <Users className="w-4 h-4 mr-2" />
                  Switch Communities
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation("/admin")}>
                  <Settings className="w-4 h-4 mr-2" />
                  Administration
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => logoutMutation.mutate()}
                  className="text-destructive focus:text-destructive"
                  data-testid="button-logout"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Notifications */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="relative"
                  data-testid="button-notifications"
                >
                  <Bell className="h-5 w-5" />
                  {totalNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground w-5 h-5 rounded-full text-xs flex items-center justify-center animate-pulse">
                      {totalNotifications}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Notifications</h3>
                    <Badge variant="secondary">{totalNotifications}</Badge>
                  </div>
                  
                  {totalNotifications === 0 ? (
                    <div className="text-center py-6 text-muted-foreground">
                      <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No new notifications</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {/* Pending Questions */}
                      {questions?.filter(q => q.status === 'pending').slice(0, 3).map((question: any) => (
                        <div key={question.id} className="flex items-start space-x-3 p-2 hover:bg-muted rounded-lg cursor-pointer">
                          <AlertCircle className="h-4 w-4 text-destructive mt-1" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">New Question</p>
                            <p className="text-xs text-muted-foreground truncate">{question.content}</p>
                            <p className="text-xs text-muted-foreground">Priority: {question.priority}</p>
                          </div>
                        </div>
                      ))}
                      
                      {/* Upcoming Meetings */}
                      {meetings?.filter(m => new Date(m.startsAt) > new Date()).slice(0, 2).map((meeting: any) => (
                        <div key={meeting.id} className="flex items-start space-x-3 p-2 hover:bg-muted rounded-lg cursor-pointer">
                          <Clock className="h-4 w-4 text-blue-600 mt-1" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">Upcoming Meeting</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(meeting.startsAt).toLocaleDateString()} at {new Date(meeting.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {totalNotifications > 0 && (
                    <div className="pt-2 border-t">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => setLocation('/questions')}
                      >
                        View All
                      </Button>
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </header>

      {/* Desktop Navigation Bar */}
      <nav className="hidden md:block bg-white dark:bg-card border-b border-border px-2 sm:px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center space-x-4 lg:space-x-8 overflow-x-auto">
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => setLocation(item.href)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                isActive(item.href)
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
              }`}
              data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.name}</span>
              {item.name === "Questions" && totalNotifications > 0 && (
                <span className="bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs animate-pulse">
                  {totalNotifications}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}