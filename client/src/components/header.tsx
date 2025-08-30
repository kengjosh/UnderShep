import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Menu, Search, User, Bell, LogOut, Home, Calendar, MessageCircle, CalendarDays, Users, BarChart, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import logoImage from "@assets/ChatGPT Image Aug 29, 2025, 05_32_25 PM_1756503200272.png";

export default function Header() {
  const { user, logoutMutation } = useAuth();
  const [location, setLocation] = useLocation();
  const [isNavOpen, setIsNavOpen] = useState(false);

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
    setIsNavOpen(false);
  };

  return (
    <div className="w-full">
      {/* Promotional Banner */}
      <div className="bg-black text-white text-center py-2 px-4">
        <p className="text-sm font-medium">
          WELCOME TO WAYMARK - FAITHFULLY TRACKING YOUR SPIRITUAL JOURNEY
        </p>
      </div>

      {/* Main Header */}
      <header className="bg-white dark:bg-card border-b border-border px-4 py-3">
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
                        {item.name === "Questions" && (
                          <span className="ml-auto bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs animate-pulse">
                            3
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
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center border border-primary/20">
              <img 
                src={logoImage} 
                alt="WAYMARK Logo" 
                className="w-8 h-8 object-contain"
              />
            </div>
            <div className="text-center">
              <h1 className="font-bold text-xl tracking-wide">WAYMARK</h1>
              <p className="text-xs text-muted-foreground font-medium tracking-wider uppercase">EST.2025</p>
            </div>
          </div>

          {/* Right - Action Icons */}
          <div className="flex items-center space-x-2">
            {/* Search */}
            <Button 
              variant="ghost" 
              size="icon"
              data-testid="button-search"
            >
              <Search className="h-5 w-5" />
            </Button>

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
                      <p className="text-xs text-muted-foreground">Member</p>
                    </div>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation("/profile")}>
                  <User className="w-4 h-4 mr-2" />
                  Profile Settings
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
            <Button 
              variant="ghost" 
              size="icon"
              className="relative"
              data-testid="button-notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground w-5 h-5 rounded-full text-xs flex items-center justify-center animate-pulse">
                3
              </span>
            </Button>
          </div>
        </div>
      </header>

      {/* Desktop Navigation Bar */}
      <nav className="hidden md:block bg-white dark:bg-card border-b border-border px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center space-x-8">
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
              {item.name === "Questions" && (
                <span className="bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs animate-pulse">
                  3
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}