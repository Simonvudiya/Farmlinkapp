import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppHeader from "@/components/AppHeader";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { User, userRoles } from "@shared/schema";

export default function AdminDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [contentForm, setContentForm] = useState({
    title: "",
    description: "",
    content: "",
    category: "",
    externalUrl: "",
    isPublished: false,
  });

  // Redirect if not authenticated or not admin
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

    if (!isLoading && user && user.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "Admin access required.",
        variant: "destructive",
      });
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // Fetch users
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
    enabled: isAuthenticated && user?.role === 'admin',
    retry: false,
  });

  // Update user role mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string, role: string }) => {
      return await apiRequest("PATCH", `/api/admin/users/${userId}/role`, { role });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User role updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to update user role.",
        variant: "destructive",
      });
    },
  });

  // Suspend user mutation
  const suspendUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("PATCH", `/api/admin/users/${userId}/suspend`, {});
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User suspended successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to suspend user.",
        variant: "destructive",
      });
    },
  });

  // Create educational content mutation
  const createContentMutation = useMutation({
    mutationFn: async (contentData: any) => {
      return await apiRequest("POST", "/api/educational-content", contentData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Educational content created successfully.",
      });
      setContentForm({
        title: "",
        description: "",
        content: "",
        category: "",
        externalUrl: "",
        isPublished: false,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to create educational content.",
        variant: "destructive",
      });
    },
  });

  const handleContentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contentForm.title || !contentForm.category) {
      toast({
        title: "Validation Error",
        description: "Title and category are required.",
        variant: "destructive",
      });
      return;
    }

    createContentMutation.mutate(contentForm);
  };

  if (isLoading || usersLoading) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
        <AppHeader />
        <div className="p-4 space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-10 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-10 bg-muted rounded"></div>
              </div>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
        <AppHeader />
        <div className="p-4">
          <Card>
            <CardContent className="p-6 text-center">
              <i className="fas fa-exclamation-triangle text-4xl text-destructive mb-4"></i>
              <h3 className="font-semibold mb-2">Access Denied</h3>
              <p className="text-muted-foreground text-sm">
                Admin access required to view this page.
              </p>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const userStats = {
    total: users.length,
    sellers: users.filter(u => u.role === 'seller').length,
    buyers: users.filter(u => u.role === 'buyer').length,
    admins: users.filter(u => u.role === 'admin').length,
    active: users.filter(u => u.isActive).length,
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
      <AppHeader />
      
      <div className="p-4">
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="flex items-center text-destructive">
              <i className="fas fa-crown mr-2"></i>
              Admin Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="bg-muted p-2 rounded text-center">
                <p className="font-bold text-lg" data-testid="text-stat-total-users">{userStats.total}</p>
                <p className="text-muted-foreground">Total Users</p>
              </div>
              <div className="bg-muted p-2 rounded text-center">
                <p className="font-bold text-lg" data-testid="text-stat-active-sellers">{userStats.sellers}</p>
                <p className="text-muted-foreground">Active Sellers</p>
              </div>
              <div className="bg-muted p-2 rounded text-center">
                <p className="font-bold text-lg" data-testid="text-stat-buyers">{userStats.buyers}</p>
                <p className="text-muted-foreground">Buyers</p>
              </div>
              <div className="bg-muted p-2 rounded text-center">
                <p className="font-bold text-lg" data-testid="text-stat-active-users">{userStats.active}</p>
                <p className="text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">Content</TabsTrigger>
          </TabsList>
          
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-users mr-2"></i>
                  User Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {users.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between p-3 border border-border rounded-lg"
                      data-testid={`user-row-${u.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate" data-testid={`text-user-name-${u.id}`}>
                          {u.firstName || u.lastName 
                            ? `${u.firstName || ''} ${u.lastName || ''}`.trim()
                            : u.email || 'Unknown User'
                          }
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            className={
                              u.role === 'admin' ? 'bg-destructive text-destructive-foreground' :
                              u.role === 'seller' ? 'bg-accent text-accent-foreground' :
                              u.role === 'buyer' ? 'bg-primary text-primary-foreground' :
                              'bg-muted text-muted-foreground'
                            }
                            data-testid={`badge-role-${u.id}`}
                          >
                            {u.role}
                          </Badge>
                          {!u.isActive && (
                            <Badge variant="destructive" data-testid={`badge-suspended-${u.id}`}>
                              Suspended
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-1">
                        <Select
                          onValueChange={(newRole) => updateRoleMutation.mutate({ userId: u.id, role: newRole })}
                          defaultValue={u.role}
                        >
                          <SelectTrigger className="w-24 h-8 text-xs" data-testid={`select-role-${u.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {userRoles.map((role) => (
                              <SelectItem key={role} value={role}>
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        
                        {u.isActive && u.id !== user.id && (
                          <Button
                            variant="destructive"
                            size="sm"
                            className="text-xs h-6"
                            onClick={() => suspendUserMutation.mutate(u.id)}
                            disabled={suspendUserMutation.isPending}
                            data-testid={`button-suspend-${u.id}`}
                          >
                            Suspend
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="content" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-file-alt mr-2"></i>
                  Create Educational Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleContentSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      value={contentForm.title}
                      onChange={(e) => setContentForm({...contentForm, title: e.target.value})}
                      placeholder="Content title"
                      data-testid="input-content-title"
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select onValueChange={(value) => setContentForm({...contentForm, category: value})}>
                      <SelectTrigger data-testid="select-content-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="guides">Farming Guides</SelectItem>
                        <SelectItem value="events">Events</SelectItem>
                        <SelectItem value="tips">Tips & Tricks</SelectItem>
                        <SelectItem value="news">News</SelectItem>
                        <SelectItem value="resources">Resources</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={contentForm.description}
                      onChange={(e) => setContentForm({...contentForm, description: e.target.value})}
                      placeholder="Brief description"
                      rows={2}
                      data-testid="textarea-content-description"
                    />
                  </div>

                  <div>
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      value={contentForm.content}
                      onChange={(e) => setContentForm({...contentForm, content: e.target.value})}
                      placeholder="Full content text"
                      rows={4}
                      data-testid="textarea-content-body"
                    />
                  </div>

                  <div>
                    <Label htmlFor="externalUrl">External URL (optional)</Label>
                    <Input
                      id="externalUrl"
                      type="url"
                      value={contentForm.externalUrl}
                      onChange={(e) => setContentForm({...contentForm, externalUrl: e.target.value})}
                      placeholder="https://example.com"
                      data-testid="input-external-url"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={createContentMutation.isPending}
                    data-testid="button-create-content"
                  >
                    {createContentMutation.isPending ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Creating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-plus mr-2"></i>
                        Create Content
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <BottomNavigation />
    </div>
  );
}
