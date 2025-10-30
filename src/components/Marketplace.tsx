import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { Dashboard } from "./Dashboard";
import { SellForm } from "./SellForm";
import { Id } from "../../convex/_generated/dataModel";

interface MarketplaceProps {
  currentView: "marketplace" | "dashboard" | "sell";
}

export function Marketplace({ currentView }: MarketplaceProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Id<"products"> | null>(null);

  const products = useQuery(api.products.list, {
    category: selectedCategory || undefined,
    search: searchQuery || undefined,
  });

  const featuredProducts = useQuery(api.products.list, { featured: true });

  const categories = [
    "Scripts",
    "Models",
    "GUIs",
    "Plugins",
    "Audio",
    "Decals",
    "Services",
    "Templates",
  ];

  if (currentView === "dashboard") {
    return <Dashboard />;
  }

  if (currentView === "sell") {
    return <SellForm />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 text-white">
        <h2 className="text-3xl font-bold mb-4">Discover Amazing Roblox Assets</h2>
        <p className="text-xl opacity-90 mb-6">
          Find scripts, models, GUIs, and more from talented developers
        </p>
        
        {/* Search Bar */}
        <div className="max-w-2xl">
          <input
            type="text"
            placeholder="Search for assets, scripts, models..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-6 py-4 rounded-xl text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-white/30"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4">Categories</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory("")}
            className={`px-4 py-2 rounded-full font-medium transition-colors ${
              selectedCategory === ""
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full font-medium transition-colors ${
                selectedCategory === category
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      {!searchQuery && !selectedCategory && featuredProducts && featuredProducts.length > 0 && (
        <div className="mb-12">
          <h3 className="text-2xl font-bold mb-6">Featured Products</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onSelect={() => setSelectedProduct(product._id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* All Products */}
      <div>
        <h3 className="text-2xl font-bold mb-6">
          {searchQuery ? `Search Results for "${searchQuery}"` : 
           selectedCategory ? `${selectedCategory}` : "All Products"}
        </h3>
        
        {products === undefined ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h4 className="text-xl font-semibold text-gray-600 mb-2">No products found</h4>
            <p className="text-gray-500">Try adjusting your search or browse different categories</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onSelect={() => setSelectedProduct(product._id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Modal */}
      {selectedProduct && (
        <ProductModal
          productId={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
