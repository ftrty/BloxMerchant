import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { useState } from "react";
import { toast } from "sonner";

interface ProductModalProps {
  productId: Id<"products">;
  onClose: () => void;
}

export function ProductModal({ productId, onClose }: ProductModalProps) {
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const product = useQuery(api.products.getById, { id: productId });
  const createOrder = useMutation(api.orders.create);
  const createReview = useMutation(api.reviews.create);
  const getDownloadUrl = useQuery(api.orders.getDownloadUrl, { productId });

  const handlePurchase = async () => {
    try {
      await createOrder({ productId });
      toast.success("Purchase successful! You can now download the product.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Purchase failed");
    }
  };

  const handleReview = async () => {
    try {
      await createReview({ productId, rating, comment });
      toast.success("Review submitted successfully!");
      setShowReviewForm(false);
      setComment("");
      setRating(5);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to submit review");
    }
  };

  if (!product) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">{product.title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Image and Details */}
            <div>
              {/* Product Image */}
              <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden mb-6">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">
                    📦
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="space-y-4">
                <div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm font-medium rounded-full">
                    {product.category}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">⭐</span>
                    <span className="font-medium">{product.rating.toFixed(1)}</span>
                    <span className="text-gray-500">({product.reviewCount} reviews)</span>
                  </div>
                  <div className="text-gray-500">
                    {product.downloads} downloads
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600 leading-relaxed">{product.description}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Purchase and Seller Info */}
            <div>
              {/* Price and Purchase */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <div className="text-3xl font-bold text-gray-900 mb-4">
                  {product.price === 0 ? "Free" : `$${product.price}`}
                </div>

                {getDownloadUrl ? (
                  <div className="space-y-3">
                    <div className="text-green-600 font-medium">✓ You own this product</div>
                    <a
                      href={getDownloadUrl}
                      download
                      className="block w-full bg-green-600 text-white text-center py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                    >
                      Download
                    </a>
                    <button
                      onClick={() => setShowReviewForm(true)}
                      className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                    >
                      Write a Review
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handlePurchase}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    {product.price === 0 ? "Get for Free" : "Purchase"}
                  </button>
                )}
              </div>

              {/* Seller Info */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Seller Information</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {product.seller.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{product.seller.name}</span>
                      {product.seller.isVerified && (
                        <span className="text-blue-500" title="Verified Developer">✓</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      {product.seller.rating > 0 && (
                        <>⭐ {product.seller.rating.toFixed(1)} • </>
                      )}
                      {product.seller.totalSales} sales
                    </div>
                  </div>
                </div>
              </div>

              {/* Reviews */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Reviews</h3>
                <div className="space-y-4 max-h-64 overflow-y-auto">
                  {product.reviews.length === 0 ? (
                    <p className="text-gray-500">No reviews yet</p>
                  ) : (
                    product.reviews.map((review) => (
                      <div key={review._id} className="border-b border-gray-100 pb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">{review.buyerName}</span>
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span
                                key={i}
                                className={i < review.rating ? "text-yellow-400" : "text-gray-300"}
                              >
                                ⭐
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600">{review.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Review Form Modal */}
        {showReviewForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-60">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
              <h3 className="text-xl font-bold mb-4">Write a Review</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setRating(i + 1)}
                      className={`text-2xl ${i < rating ? "text-yellow-400" : "text-gray-300"}`}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  placeholder="Share your experience with this product..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowReviewForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReview}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Submit Review
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
