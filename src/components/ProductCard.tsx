interface ProductCardProps {
  product: {
    _id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    imageUrl: string | null;
    downloads: number;
    rating: number;
    reviewCount: number;
    seller: {
      name: string;
      isVerified: boolean;
    };
  };
  onSelect: () => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <div
      onClick={onSelect}
      className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer border border-gray-100 hover:border-gray-200 group"
    >
      {/* Product Image */}
      <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-xl overflow-hidden">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">
            📦
          </div>
        )}
      </div>

      <div className="p-4">
        {/* Category Badge */}
        <div className="flex items-center justify-between mb-2">
          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <span>⭐</span>
            <span>{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {product.title}
        </h3>

        {/* Description */}
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {product.description}
        </p>

        {/* Seller Info */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <span>{product.seller.name}</span>
            {product.seller.isVerified && (
              <span className="text-blue-500" title="Verified Developer">✓</span>
            )}
          </div>
          <div className="text-sm text-gray-500">
            {product.downloads} downloads
          </div>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-gray-900">
            {product.price === 0 ? "Free" : `$${product.price}`}
          </span>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
            View
          </button>
        </div>
      </div>
    </div>
  );
}
