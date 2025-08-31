import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { productCategories } from "@shared/schema";

interface SearchAndFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

const categoryConfig = {
  vegetables: { icon: "fas fa-carrot", label: "Vegetables" },
  fruits: { icon: "fas fa-apple-alt", label: "Fruits" },
  grains: { icon: "fas fa-wheat-awn", label: "Grains" },
  livestock: { icon: "fas fa-cow", label: "Livestock" },
  dairy: { icon: "fas fa-cheese", label: "Dairy" },
  other: { icon: "fas fa-box", label: "Other" },
};

export default function SearchAndFilters({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
}: SearchAndFiltersProps) {
  return (
    <div className="bg-card p-4 border-b border-border">
      <div className="relative mb-4">
        <Input
          type="text"
          placeholder="Search for vegetables, fruits, livestock..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
        <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
      </div>
      
      <div className="flex space-x-2 overflow-x-auto pb-2">
        <Button
          variant={selectedCategory === "" ? "default" : "outline"}
          size="sm"
          className="flex-shrink-0"
          onClick={() => setSelectedCategory("")}
          data-testid="button-category-all"
        >
          <i className="fas fa-th-large mr-2"></i>
          All
        </Button>
        
        {productCategories.map((category) => {
          const config = categoryConfig[category] || { icon: "fas fa-box", label: category };
          return (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              className="flex-shrink-0"
              onClick={() => setSelectedCategory(category)}
              data-testid={`button-category-${category}`}
            >
              <i className={`${config.icon} mr-2`}></i>
              {config.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
