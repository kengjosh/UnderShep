import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export default function Sidebar() {
  const { user, logoutMutation } = useAuth();
  const [location, setLocation] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: "fas fa-home" },
    { name: "My Tracking", href: "/tracking", icon: "fas fa-calendar-check" },
    { name: "Questions", href: "/questions", icon: "fas fa-question-circle" },
    { name: "Meetings", href: "/meetings", icon: "fas fa-calendar-alt" },
    { name: "My Subgroup", href: "/subgroup", icon: "fas fa-users" },
    { name: "Reports", href: "/reports", icon: "fas fa-chart-line" },
    { name: "Admin", href: "/admin", icon: "fas fa-cog" },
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
    <aside className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-cross text-primary-foreground"></i>
          </div>
          <div>
            <h1 className="font-semibold text-lg">Accountability</h1>
            <p className="text-sm text-muted-foreground">Faith Community</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => (
          <button
            key={item.name}
            onClick={() => setLocation(item.href)}
            className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors ${
              isActive(item.href)
                ? "bg-primary text-primary-foreground"
                : "hover:bg-accent hover:text-accent-foreground"
            }`}
            data-testid={`nav-${item.name.toLowerCase().replace(" ", "-")}`}
          >
            <i className={`${item.icon} w-5`}></i>
            <span>{item.name}</span>
            {item.name === "Questions" && (
              <span className="ml-auto bg-destructive text-destructive-foreground px-2 py-1 rounded-full text-xs">
                3
              </span>
            )}
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <span className="text-primary-foreground text-sm font-medium">
              {user ? getInitials(user.displayName) : "??"}
            </span>
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm" data-testid="text-user-name">
              {user?.displayName || "Unknown User"}
            </p>
            <p className="text-xs text-muted-foreground">Member</p>
          </div>
          <button
            onClick={() => logoutMutation.mutate()}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-logout"
          >
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </div>
    </aside>
  );
}
