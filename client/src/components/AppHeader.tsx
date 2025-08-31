import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function AppHeader() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  return (
    <header className="bg-primary text-primary-foreground p-4 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <i className="fas fa-seedling text-2xl"></i>
          <h1 className="text-xl font-bold">FarmLink</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            className="text-primary-foreground hover:bg-primary-foreground/20 relative"
            data-testid="button-notifications"
          >
            <i className="fas fa-bell text-lg"></i>
            <span className="absolute -top-1 -right-1 bg-destructive text-xs rounded-full w-4 h-4 flex items-center justify-center text-white">
              3
            </span>
          </Button>
          
          {user?.role === 'admin' && (
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-foreground hover:bg-primary-foreground/20"
              onClick={() => navigate("/admin")}
              data-testid="button-admin"
            >
              <i className="fas fa-crown text-lg"></i>
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            className="text-primary-foreground hover:bg-primary-foreground/20"
            onClick={() => navigate("/profile")}
            data-testid="button-profile"
          >
            {user?.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt="Profile"
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <i className="fas fa-user-circle text-2xl"></i>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
