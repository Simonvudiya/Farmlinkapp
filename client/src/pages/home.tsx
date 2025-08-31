import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import AppHeader from "@/components/AppHeader";
import SearchAndFilters from "@/components/SearchAndFilters";
import ProductCard from "@/components/ProductCard";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Product } from "@shared/schema";
import { getCurrentLocation } from "@/lib/location";

export default function Home() {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  // Get user's location
  useEffect(() => {
    getCurrentLocation()
      .then(setUserLocation)
      .catch(console.error);
  }, []);

  // Fetch products
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products', { category: selectedCategory, search: searchQuery }],
    enabled: true,
  });

  // Filter and sort products by distance if location is available
  const sortedProducts = userLocation ? products.sort((a, b) => {
    if (!a.gpsLatitude || !a.gpsLongitude || !b.gpsLatitude || !b.gpsLongitude) return 0;
    
    const distanceA = Math.sqrt(
      Math.pow(a.gpsLatitude - userLocation.lat, 2) + 
      Math.pow(a.gpsLongitude - userLocation.lng, 2)
    );
    const distanceB = Math.sqrt(
      Math.pow(b.gpsLatitude - userLocation.lat, 2) + 
      Math.pow(b.gpsLongitude - userLocation.lng, 2)
    );
    
    return distanceA - distanceB;
  }) : products;

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
      <AppHeader />
      
      <SearchAndFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
      />

      {/* Live Market Feed */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Live Market Feed</h2>
          <span className="text-sm text-muted-foreground flex items-center">
            <i className="fas fa-circle text-accent mr-1 animate-pulse"></i>
            {products.length} items available
          </span>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card rounded-lg border border-border p-4 animate-pulse">
                <div className="h-48 bg-muted rounded-lg mb-4"></div>
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <i className="fas fa-search text-4xl text-muted-foreground mb-4"></i>
              <h3 className="font-semibold mb-2">No products found</h3>
              <p className="text-muted-foreground text-sm mb-4">
                {searchQuery || selectedCategory 
                  ? "Try adjusting your search or filters" 
                  : "Be the first to add products to the marketplace"
                }
              </p>
              {user?.role === 'seller' && (
                <Button data-testid="button-add-product">
                  <i className="fas fa-plus mr-2"></i>
                  Add Product
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4" data-testid="products-list">
            {sortedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                userLocation={userLocation}
              />
            ))}
          </div>
        )}
      </div>

      {/* Educational Content Section */}
      <div className="bg-muted p-4 mt-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <i className="fas fa-graduation-cap mr-2 text-primary"></i>
          Agricultural Resources
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-card p-4 rounded-lg border border-border">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
              <i className="fas fa-book text-primary"></i>
            </div>
            <h4 className="font-medium mb-2">Farming Guides</h4>
            <p className="text-xs text-muted-foreground">Learn best practices for crop cultivation</p>
          </div>
          <div className="bg-card p-4 rounded-lg border border-border">
            <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center mb-3">
              <i className="fas fa-calendar text-accent"></i>
            </div>
            <h4 className="font-medium mb-2">Events</h4>
            <p className="text-xs text-muted-foreground">Upcoming agricultural events and workshops</p>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      {user?.role === 'seller' && (
        <Button
          className="fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg z-10 p-0"
          data-testid="button-quick-sell"
        >
          <i className="fas fa-camera text-xl"></i>
        </Button>
      )}

      <BottomNavigation />
    </div>
  );
}
