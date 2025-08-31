import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function BottomNavigation() {
  const [location, navigate] = useLocation();
  const { user } = useAuth();

  const navItems = [
    { 
      path: "/", 
      icon: "fas fa-home", 
      label: "Home", 
      allowed: true 
    },
    { 
      path: "/education", 
      icon: "fas fa-graduation-cap", 
      label: "Learn", 
      allowed: true 
    },
    { 
      path: "/sell", 
      icon: "fas fa-plus-circle", 
      label: "Sell", 
      allowed: user?.role === 'seller' || user?.role === 'admin',
      size: "text-2xl"
    },
    { 
      path: "/messages", 
      icon: "fas fa-comments", 
      label: "Messages", 
      allowed: user?.role !== 'guest' 
    },
    { 
      path: "/profile", 
      icon: "fas fa-user", 
      label: "Profile", 
      allowed: true 
    },
  ];

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-card border-t border-border z-20">
      <div className="grid grid-cols-5 h-16">
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center space-y-1 transition-colors ${
              isActive(item.path) 
                ? "text-primary" 
                : item.allowed 
                  ? "text-muted-foreground hover:text-foreground" 
                  : "text-muted-foreground/50 cursor-not-allowed"
            }`}
            disabled={!item.allowed}
            data-testid={`nav-${item.label.toLowerCase()}`}
          >
            <i className={`${item.icon} ${item.size || "text-lg"}`}></i>
            <span className="text-xs font-medium">{item.label}</span>
            {!item.allowed && item.label === "Sell" && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-destructive rounded-full"></span>
            )}
          </button>
        ))}
      </div>
    </nav>
  );
}
