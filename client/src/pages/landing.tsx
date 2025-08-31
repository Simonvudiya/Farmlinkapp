import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground p-4">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <i className="fas fa-seedling text-2xl"></i>
            <h1 className="text-xl font-bold">FarmLink</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-md mx-auto p-6 text-center">
        <div className="mb-8">
          <i className="fas fa-tractor text-6xl text-primary mb-4"></i>
          <h2 className="text-2xl font-bold mb-4">Connect with Local Farmers</h2>
          <p className="text-muted-foreground mb-6">
            Discover fresh produce and livestock from small-scale farmers in your area. 
            Support local agriculture while getting the freshest products at fair prices.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-map-marker-alt text-accent text-xl"></i>
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Local Marketplace</h3>
                  <p className="text-sm text-muted-foreground">Find farmers near you</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-check-circle text-secondary text-xl"></i>
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Verified Sellers</h3>
                  <p className="text-sm text-muted-foreground">Trusted farmers and quality products</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <i className="fas fa-graduation-cap text-primary text-xl"></i>
                </div>
                <div className="text-left">
                  <h3 className="font-semibold">Agricultural Resources</h3>
                  <p className="text-sm text-muted-foreground">Educational content and farming tips</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="space-y-3">
          <Button 
            onClick={() => window.location.href = '/api/login'} 
            className="w-full" 
            size="lg"
            data-testid="button-login"
          >
            <i className="fas fa-sign-in-alt mr-2"></i>
            Get Started
          </Button>
          
          <p className="text-xs text-muted-foreground">
            Join as a buyer, seller, or browse our educational resources
          </p>
        </div>
      </div>
    </div>
  );
}
