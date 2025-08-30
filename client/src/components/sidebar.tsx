import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Home, Calendar, MessageCircle, CalendarDays, Users, BarChart, Settings, LogOut } from "lucide-react";
import logoImage from "@assets/ChatGPT Image Aug 29, 2025, 05_32_25 PM_1756503200272.png";
import { useIsMobile } from "@/hooks/use-mobile";

export default function Sidebar() {
  const { user, logoutMutation } = useAuth();
  const [location, setLocation] = useLocation();
  const isMobile = useIsMobile();

  // Hide sidebar completely on mobile
  if (isMobile) {
    return null;
  }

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

  return (
    <aside className="w-64 bg-gradient-to-b from-card to-card/50 border-r border-border flex flex-col backdrop-blur-sm">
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
      
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => (
          <button
            key={item.name}
            onClick={() => setLocation(item.href)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200 group ${
              isActive(item.href)
                ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg transform scale-105"
                : "hover:bg-accent/50 hover:text-accent-foreground hover:translate-x-1"
            }`}
            data-testid={`nav-${item.name.toLowerCase().replace(" ", "-")}`}
          >
            <item.icon className={`w-5 h-5 transition-transform duration-200 ${
              isActive(item.href) ? "" : "group-hover:scale-110"
            }`} />
            <span className="font-medium">{item.name}</span>
            {item.name === "Questions" && (
              <span className="ml-auto bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs animate-pulse">
                3
              </span>
            )}
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center ring-2 ring-primary/20">
            <span className="text-primary-foreground text-sm font-bold">
              {user ? getInitials(user.displayName) : "??"}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm" data-testid="text-user-name">
              {user?.displayName || "Unknown User"}
            </p>
            <p className="text-xs text-muted-foreground">Member</p>
          </div>
          <button
            onClick={() => logoutMutation.mutate()}
            className="text-muted-foreground hover:text-destructive transition-colors duration-200 p-2 hover:bg-destructive/10 rounded-lg"
            data-testid="button-logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
