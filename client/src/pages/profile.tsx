import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import AppHeader from "@/components/AppHeader";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
        <AppHeader />
        <div className="p-4 space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="w-20 h-20 bg-muted rounded-full mx-auto"></div>
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-2/3 mx-auto"></div>
              </div>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return 'fas fa-crown';
      case 'seller': return 'fas fa-store';
      case 'buyer': return 'fas fa-shopping-cart';
      case 'guest': return 'fas fa-eye';
      default: return 'fas fa-user';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-destructive text-destructive-foreground';
      case 'seller': return 'bg-accent text-accent-foreground';
      case 'buyer': return 'bg-primary text-primary-foreground';
      case 'guest': return 'bg-muted text-muted-foreground';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
      <AppHeader />
      
      <div className="p-4 space-y-4">
        {/* Profile Card */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="mb-4">
              {user.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt="Profile"
                  className="w-20 h-20 rounded-full mx-auto object-cover"
                  data-testid="img-profile-avatar"
                />
              ) : (
                <div className="w-20 h-20 bg-secondary rounded-full mx-auto flex items-center justify-center">
                  <i className="fas fa-user text-2xl text-secondary-foreground"></i>
                </div>
              )}
            </div>
            
            <h2 className="text-xl font-bold mb-2" data-testid="text-user-name">
              {user.firstName || user.lastName 
                ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
                : 'User'
              }
            </h2>
            
            <p className="text-muted-foreground mb-3" data-testid="text-user-email">
              {user.email || 'No email provided'}
            </p>

            <div className="flex items-center justify-center space-x-2 mb-4">
              <Badge className={getRoleColor(user.role)} data-testid={`badge-role-${user.role}`}>
                <i className={`${getRoleIcon(user.role)} mr-1`}></i>
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </Badge>
              
              {user.isVerified && (
                <Badge className="bg-accent text-accent-foreground" data-testid="badge-verified">
                  <i className="fas fa-check-circle mr-1"></i>
                  Verified
                </Badge>
              )}
            </div>

            {user.location && (
              <p className="text-sm text-muted-foreground flex items-center justify-center" data-testid="text-user-location">
                <i className="fas fa-map-marker-alt mr-1"></i>
                {user.location}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {user.role === 'seller' && (
              <Button variant="outline" className="w-full justify-start" data-testid="button-manage-products">
                <i className="fas fa-box mr-3"></i>
                Manage My Products
              </Button>
            )}
            
            {user.role === 'admin' && (
              <Button variant="outline" className="w-full justify-start" data-testid="button-admin-dashboard">
                <i className="fas fa-cog mr-3"></i>
                Admin Dashboard
              </Button>
            )}
            
            {user.role !== 'guest' && (
              <>
                <Button variant="outline" className="w-full justify-start" data-testid="button-transaction-history">
                  <i className="fas fa-history mr-3"></i>
                  Transaction History
                </Button>
                
                <Button variant="outline" className="w-full justify-start" data-testid="button-messages">
                  <i className="fas fa-comments mr-3"></i>
                  Messages
                </Button>
              </>
            )}
            
            <Button variant="outline" className="w-full justify-start" data-testid="button-settings">
              <i className="fas fa-cog mr-3"></i>
              Settings
            </Button>
          </CardContent>
        </Card>

        {/* Account Stats */}
        {user.role !== 'guest' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Account Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary" data-testid="text-stat-transactions">0</p>
                  <p className="text-xs text-muted-foreground">Transactions</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-accent" data-testid="text-stat-rating">5.0</p>
                  <p className="text-xs text-muted-foreground">Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Logout Button */}
        <Button 
          onClick={handleLogout} 
          variant="destructive" 
          className="w-full"
          data-testid="button-logout"
        >
          <i className="fas fa-sign-out-alt mr-2"></i>
          Logout
        </Button>
      </div>

      <BottomNavigation />
    </div>
  );
}
