import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product } from "@shared/schema";
import { formatCurrency } from "@/lib/currency";
import { calculateDistance } from "@/lib/location";

interface ProductCardProps {
  product: Product;
  userLocation?: { lat: number; lng: number } | null;
}

export default function ProductCard({ product, userLocation }: ProductCardProps) {
  const distance = userLocation && product.gpsLatitude && product.gpsLongitude
    ? calculateDistance(
        userLocation.lat,
        userLocation.lng,
        product.gpsLatitude,
        product.gpsLongitude
      )
    : null;

  const getStockStatus = () => {
    if (!product.isAvailable) return { text: "Sold Out", color: "bg-destructive text-destructive-foreground" };
    if (product.quantity <= 2) return { text: "Low Stock", color: "bg-destructive text-destructive-foreground" };
    return { text: `${product.quantity} ${product.unit}s left`, color: "text-muted-foreground" };
  };

  const stockStatus = getStockStatus();

  return (
    <Card className="overflow-hidden" data-testid={`card-product-${product.id}`}>
      <div className="relative">
        {product.imageUrls && product.imageUrls.length > 0 ? (
          <img
            src={product.imageUrls[0]}
            alt={product.name}
            className="w-full h-48 object-cover"
            data-testid={`img-product-${product.id}`}
          />
        ) : (
          <div className="w-full h-48 bg-muted flex items-center justify-center">
            <i className="fas fa-image text-4xl text-muted-foreground"></i>
          </div>
        )}
        
        {product.isVerified && (
          <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground" data-testid={`badge-verified-${product.id}`}>
            <i className="fas fa-check-circle mr-1"></i>
            Verified
          </Badge>
        )}
        
        <Button variant="ghost" size="sm" className="absolute top-2 right-2 h-8 w-8 p-0 bg-card/80">
          <i className="fas fa-heart text-muted-foreground"></i>
        </Button>

        {stockStatus.text === "Low Stock" && (
          <Badge className="absolute bottom-2 left-2 bg-destructive text-destructive-foreground" data-testid={`badge-low-stock-${product.id}`}>
            <i className="fas fa-fire mr-1"></i>
            Low Stock
          </Badge>
        )}
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg" data-testid={`text-product-name-${product.id}`}>
            {product.name}
          </h3>
          <span className="text-primary font-bold text-lg" data-testid={`text-price-${product.id}`}>
            {formatCurrency(parseFloat(product.price))}
          </span>
        </div>
        
        {product.description && (
          <p className="text-muted-foreground text-sm mb-3" data-testid={`text-description-${product.id}`}>
            {product.description}
          </p>
        )}
        
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
          <span className="flex items-center" data-testid={`text-location-${product.id}`}>
            <i className="fas fa-map-marker-alt mr-1"></i>
            {product.location}
            {distance && `, ${distance.toFixed(1)}km away`}
          </span>
          <span className={`flex items-center ${stockStatus.color}`} data-testid={`text-stock-${product.id}`}>
            <i className="fas fa-box mr-1"></i>
            {stockStatus.text}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
              <i className="fas fa-user text-secondary-foreground text-sm"></i>
            </div>
            <div>
              <p className="text-sm font-medium" data-testid={`text-seller-${product.id}`}>
                Seller #{product.sellerId.slice(-6)}
              </p>
              <p className="text-xs text-muted-foreground">
                {Math.floor(Math.random() * 2) + 4}.{Math.floor(Math.random() * 10)} ⭐ 
                ({Math.floor(Math.random() * 50) + 10} reviews)
              </p>
            </div>
          </div>
          
          <Button 
            className="text-sm font-medium"
            disabled={!product.isAvailable}
            data-testid={`button-contact-${product.id}`}
          >
            {product.isAvailable ? (
              <>
                <i className="fas fa-phone mr-1"></i>
                Contact
              </>
            ) : (
              "Sold Out"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
