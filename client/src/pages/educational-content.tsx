import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/components/AppHeader";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EducationalContent } from "@shared/schema";

const categories = [
  { value: "", label: "All Categories", icon: "fas fa-th-large" },
  { value: "guides", label: "Farming Guides", icon: "fas fa-book" },
  { value: "events", label: "Events", icon: "fas fa-calendar" },
  { value: "tips", label: "Tips & Tricks", icon: "fas fa-lightbulb" },
  { value: "news", label: "News", icon: "fas fa-newspaper" },
  { value: "resources", label: "Resources", icon: "fas fa-tools" },
];

export default function EducationalContentPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Fetch educational content
  const { data: content = [], isLoading } = useQuery<EducationalContent[]>({
    queryKey: ['/api/educational-content', { category: selectedCategory }],
    enabled: true,
  });

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
      <AppHeader />
      
      {/* Categories Filter */}
      <div className="bg-card p-4 border-b border-border">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <i className="fas fa-graduation-cap mr-2 text-primary"></i>
          Agricultural Resources
        </h2>
        
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Button
              key={category.value}
              variant={selectedCategory === category.value ? "default" : "outline"}
              size="sm"
              className="flex-shrink-0"
              onClick={() => setSelectedCategory(category.value)}
              data-testid={`button-category-${category.value || 'all'}`}
            >
              <i className={`${category.icon} mr-2`}></i>
              {category.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Content List */}
      <div className="p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="animate-pulse space-y-3">
                    <div className="h-4 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : content.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <i className="fas fa-book-open text-4xl text-muted-foreground mb-4"></i>
              <h3 className="font-semibold mb-2">No content available</h3>
              <p className="text-muted-foreground text-sm">
                {selectedCategory 
                  ? "No content found in this category" 
                  : "Check back later for educational resources"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4" data-testid="content-list">
            {content.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                {item.imageUrl && (
                  <div className="relative h-48">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      data-testid={`img-content-${item.id}`}
                    />
                  </div>
                )}
                
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg leading-tight" data-testid={`text-title-${item.id}`}>
                      {item.title}
                    </CardTitle>
                    <Badge variant="secondary" className="ml-2" data-testid={`badge-category-${item.id}`}>
                      {item.category}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  {item.description && (
                    <p className="text-muted-foreground text-sm mb-3" data-testid={`text-description-${item.id}`}>
                      {item.description}
                    </p>
                  )}
                  
                  {item.content && (
                    <div className="mb-4">
                      <p className="text-sm line-clamp-3" data-testid={`text-content-${item.id}`}>
                        {item.content}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    
                    <div className="flex space-x-2">
                      {item.externalUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          data-testid={`button-external-${item.id}`}
                        >
                          <a
                            href={item.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <i className="fas fa-external-link-alt mr-1"></i>
                            Visit Link
                          </a>
                        </Button>
                      )}
                      
                      {item.fileUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                          data-testid={`button-download-${item.id}`}
                        >
                          <a
                            href={item.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <i className="fas fa-download mr-1"></i>
                            Download
                          </a>
                        </Button>
                      )}
                      
                      <Button
                        variant="default"
                        size="sm"
                        data-testid={`button-read-more-${item.id}`}
                      >
                        <i className="fas fa-eye mr-1"></i>
                        Read More
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Featured Resources */}
      <div className="bg-muted p-4 mt-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <i className="fas fa-star mr-2 text-accent"></i>
          Featured Resources
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-phone text-primary text-xl"></i>
                </div>
                <div>
                  <h4 className="font-medium">Agricultural Helpline</h4>
                  <p className="text-xs text-muted-foreground">Get expert advice from agricultural specialists</p>
                  <p className="text-sm font-semibold text-primary">+254 700 000 000</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-cloud text-accent text-xl"></i>
                </div>
                <div>
                  <h4 className="font-medium">Weather Updates</h4>
                  <p className="text-xs text-muted-foreground">Stay informed about weather conditions for farming</p>
                  <Button variant="link" className="p-0 h-auto text-sm" data-testid="button-weather">
                    Check Weather
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
