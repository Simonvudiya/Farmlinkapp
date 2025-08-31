import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import AppHeader from "@/components/AppHeader";
import BottomNavigation from "@/components/BottomNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { getCurrentLocation } from "@/lib/location";
import { productCategories } from "@shared/schema";

export default function Sell() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    quantity: "",
    unit: "piece",
    location: "",
    gpsLatitude: null as number | null,
    gpsLongitude: null as number | null,
  });

  // Redirect if not authenticated or not a seller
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

    if (!isLoading && user && user.role !== 'seller' && user.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "Only sellers can create product listings.",
        variant: "destructive",
      });
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  // Get current location
  useEffect(() => {
    getCurrentLocation()
      .then((location) => {
        setFormData(prev => ({
          ...prev,
          gpsLatitude: location.lat,
          gpsLongitude: location.lng,
        }));
      })
      .catch(console.error);
  }, []);

  const createProductMutation = useMutation({
    mutationFn: async (productData: any) => {
      return await apiRequest("POST", "/api/products", productData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Product listed successfully!",
      });
      // Reset form
      setFormData({
        name: "",
        description: "",
        category: "",
        price: "",
        quantity: "",
        unit: "piece",
        location: "",
        gpsLatitude: formData.gpsLatitude,
        gpsLongitude: formData.gpsLongitude,
      });
      // Invalidate products cache
      queryClient.invalidateQueries({ queryKey: ['/api/products'] });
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
        description: "Failed to create product listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category || !formData.price || !formData.quantity || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createProductMutation.mutate({
      ...formData,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity),
    });
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
        <AppHeader />
        <div className="p-4">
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

  if (!user || (user.role !== 'seller' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
        <AppHeader />
        <div className="p-4">
          <Card>
            <CardContent className="p-6 text-center">
              <i className="fas fa-exclamation-triangle text-4xl text-destructive mb-4"></i>
              <h3 className="font-semibold mb-2">Access Denied</h3>
              <p className="text-muted-foreground text-sm">
                Only sellers can create product listings.
              </p>
            </CardContent>
          </Card>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background shadow-xl relative pb-20">
      <AppHeader />
      
      <div className="p-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <i className="fas fa-plus-circle mr-2 text-primary"></i>
              List Your Product
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product Name */}
              <div>
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="e.g., Fresh Organic Kale"
                  data-testid="input-product-name"
                />
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category">Category *</Label>
                <Select onValueChange={(value) => handleInputChange("category", value)}>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {productCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Describe your product..."
                  rows={3}
                  data-testid="textarea-description"
                />
              </div>

              {/* Price and Quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (KES) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleInputChange("price", e.target.value)}
                    placeholder="0.00"
                    data-testid="input-price"
                  />
                </div>
                <div>
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => handleInputChange("quantity", e.target.value)}
                    placeholder="1"
                    data-testid="input-quantity"
                  />
                </div>
              </div>

              {/* Unit */}
              <div>
                <Label htmlFor="unit">Unit</Label>
                <Select onValueChange={(value) => handleInputChange("unit", value)} defaultValue="piece">
                  <SelectTrigger data-testid="select-unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="piece">Piece</SelectItem>
                    <SelectItem value="kg">Kilogram</SelectItem>
                    <SelectItem value="bunch">Bunch</SelectItem>
                    <SelectItem value="liter">Liter</SelectItem>
                    <SelectItem value="bag">Bag</SelectItem>
                    <SelectItem value="box">Box</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Location */}
              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  placeholder="e.g., Kiambu, Kenya"
                  data-testid="input-location"
                />
                {formData.gpsLatitude && formData.gpsLongitude && (
                  <p className="text-xs text-muted-foreground mt-1">
                    <i className="fas fa-check-circle text-accent mr-1"></i>
                    GPS coordinates captured
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full" 
                disabled={createProductMutation.isPending}
                data-testid="button-submit"
              >
                {createProductMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Creating Listing...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus mr-2"></i>
                    List Product
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card className="mt-4">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <i className="fas fa-lightbulb mr-2 text-accent"></i>
              Listing Tips
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Use clear, descriptive names for your products
            </p>
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Include weight, size, or other relevant details
            </p>
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Be accurate about location for distance calculations
            </p>
            <p className="flex items-start">
              <i className="fas fa-check text-accent mr-2 mt-0.5"></i>
              Update quantity as items are sold
            </p>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}
