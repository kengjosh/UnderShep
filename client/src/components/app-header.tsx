import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Menu, Search, User, Bell, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import logoImage from "@assets/ChatGPT Image Aug 29, 2025, 05_32_25 PM_1756503200272.png";
import { Home, Calendar, MessageCircle, CalendarDays, Users, BarChart, Settings } from "lucide-react";

export default function AppHeader() {
  const { user, logoutMutation } = useAuth();
  const [location, setLocation] = useLocation();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: Home },
    { name: "My Tracking", href: "/tracking", icon: Calendar },
    { name: "Questions", href: "/questions", icon: MessageCircle },
    { name: "Meetings", href: "/meetings", icon: CalendarDays },
    { name: "My Subgroup", href: "/subgroup", icon: Users },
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
    setIsMobileNavOpen(false);
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-black text-white text-center py-2 px-4">
        <p className="text-sm font-medium tracking-wide">
          WAYMARK COMMUNITY PLATFORM - STRENGTHENING FAITH TOGETHER
        </p>
      </div>

      {/* Main Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-border sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left Side - Mobile Menu + Desktop Logo */}
          <div className="flex items-center space-x-4">
            {/* Mobile Menu Button */}
            <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="md:hidden"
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
                  {/* Mobile Logo */}
                  <div className="p-6 border-b border-border/50">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
                        <img 
                          src={logoImage} 
                          alt="WAYMARK Logo" 
                          className="w-10 h-10 object-contain"
                        />
                      </div>
                      <div>
                        <h1 className="font-bold text-xl bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">WAYMARK</h1>
                        <p className="text-sm text-muted-foreground">Faith Journey</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Mobile Navigation */}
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
                        {item.name === "Questions" && (
                          <span className="ml-auto bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs animate-pulse">
                            3
                          </span>
                        )}
                      </button>
                    ))}
                  </nav>

                  {/* Mobile User Profile */}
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
          <div className="flex items-center space-x-2 absolute left-1/2 transform -translate-x-1/2">
            <img 
              src={logoImage} 
              alt="WAYMARK Logo" 
              className="w-8 h-8 object-contain"
            />
            <div className="text-center">
              <h1 className="font-bold text-lg tracking-wide">WAYMARK</h1>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">EST.2025</p>
            </div>
          </div>

          {/* Right Side - Action Icons */}
          <div className="flex items-center space-x-2">
            {/* Search */}
            <Popover open={isSearchOpen} onOpenChange={setIsSearchOpen}>
              <PopoverTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  data-testid="button-search"
                >
                  <Search className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-3" align="end">
                <Input 
                  placeholder="Search members, questions, or content..."
                  className="w-full"
                  data-testid="input-search"
                />
              </PopoverContent>
            </Popover>

            {/* User Profile */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  data-testid="button-user-menu"
                >
                  {user ? (
                    <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground text-xs font-bold">
                      {getInitials(user.displayName)}
                    </div>
                  ) : (
                    <User className="h-5 w-5" />
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-3" align="end">
                {user ? (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 pb-3 border-b border-border">
                      <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center text-primary-foreground text-sm font-bold">
                        {getInitials(user.displayName)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{user.displayName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => logoutMutation.mutate()}
                      data-testid="button-logout-header"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Not signed in</p>
                )}
              </PopoverContent>
            </Popover>

            {/* Notifications */}
            <Button 
              variant="ghost" 
              size="icon"
              className="relative"
              data-testid="button-notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 text-xs flex items-center justify-center animate-pulse">
                3
              </span>
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}