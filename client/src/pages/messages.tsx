import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/components/AppHeader";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Message } from "@shared/schema";

export default function Messages() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect if not authenticated or guest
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

    if (!isLoading && user && user.role === 'guest') {
      toast({
        title: "Access Denied",
        description: "Guests cannot access messages.",
        variant: "destructive",
      });
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: conversations = [], isLoading: conversationsLoading } = useQuery<Message[]>({
    queryKey: ['/api/messages'],
    enabled: isAuthenticated && user?.role !== 'guest',
    retry: false,
  });

  // Group conversations by other user
  const groupedConversations = conversations.reduce((acc, message) => {
    const otherUserId = message.senderId === user?.id ? message.receiverId : message.senderId;
    if (!acc[otherUserId] || new Date(message.createdAt) > new Date(acc[otherUserId].createdAt)) {
      acc[otherUserId] = message;
    }
    return acc;
  }, {} as Record<string, Message>);

  if (isLoading || conversationsLoading) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
        <AppHeader />
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="animate-pulse flex space-x-3">
                  <div className="w-12 h-12 bg-muted rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!user || user.role === 'guest') {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
        <AppHeader />
        <div className="p-4">
          <Card>
            <CardContent className="p-6 text-center">
              <i className="fas fa-exclamation-triangle text-4xl text-destructive mb-4"></i>
              <h3 className="font-semibold mb-2">Access Denied</h3>
              <p className="text-muted-foreground text-sm">
                Guests cannot access messages. Please sign up as a buyer or seller.
              </p>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  const conversationList = Object.values(groupedConversations);

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
      <AppHeader />
      
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <i className="fas fa-comments mr-2 text-primary"></i>
                Messages
              </span>
              <Badge variant="secondary" data-testid="badge-conversation-count">
                {conversationList.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {conversationList.length === 0 ? (
              <div className="text-center py-8">
                <i className="fas fa-comment-slash text-4xl text-muted-foreground mb-4"></i>
                <h3 className="font-semibold mb-2">No conversations yet</h3>
                <p className="text-muted-foreground text-sm">
                  Start a conversation by contacting a seller or buyer from their product listing.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {conversationList.map((conversation) => {
                  const isUnread = !conversation.isRead && conversation.receiverId === user.id;
                  const otherUserId = conversation.senderId === user.id ? conversation.receiverId : conversation.senderId;
                  
                  return (
                    <div
                      key={`${conversation.senderId}-${conversation.receiverId}`}
                      className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-muted/50 cursor-pointer transition-colors"
                      data-testid={`conversation-${otherUserId}`}
                    >
                      <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                        <i className="fas fa-user text-secondary-foreground"></i>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm truncate" data-testid={`text-contact-${otherUserId}`}>
                            {conversation.senderId === user.id ? `To: ${conversation.receiverId}` : `From: ${conversation.senderId}`}
                          </p>
                          <span className="text-xs text-muted-foreground">
                            {new Date(conversation.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        
                        <p className={`text-sm truncate ${isUnread ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                          {conversation.content}
                        </p>
                        
                        {conversation.productId && (
                          <p className="text-xs text-accent flex items-center mt-1">
                            <i className="fas fa-box mr-1"></i>
                            Product inquiry
                          </p>
                        )}
                      </div>
                      
                      <div className="flex flex-col items-end space-y-1">
                        {isUnread && (
                          <div className="w-3 h-3 bg-accent rounded-full" data-testid="indicator-unread"></div>
                        )}
                        <i className="fas fa-chevron-right text-muted-foreground text-xs"></i>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-lg">Message Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Be clear about your interest in specific products
            </p>
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Discuss pickup location and payment method
            </p>
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Ask about product availability and freshness
            </p>
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Be respectful and professional in all communications
            </p>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}
