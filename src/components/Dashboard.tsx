import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function Dashboard() {
  const profile = useQuery(api.profiles.getOrCreate);
  const myProducts = useQuery(api.products.myProducts);
  const myPurchases = useQuery(api.orders.myPurchases);
  const mySales = useQuery(api.orders.mySales);

  if (!profile) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {profile.displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{profile.displayName}</h1>
              {profile.isVerified && (
                <span className="text-blue-500 text-xl" title="Verified Developer">✓</span>
              )}
            </div>
            <p className="text-gray-600 mb-2">{"bio" in profile ? profile.bio || "No bio yet" : "No bio yet"}</p>
            <div className="flex gap-6 text-sm text-gray-500">
              <span>⭐ {profile.rating.toFixed(1)} rating</span>
              <span>💰 ${profile.totalEarnings} earned</span>
              <span>📦 {profile.totalSales} sales</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* My Products */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Products</h2>
          {myProducts === undefined ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          ) : myProducts.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No products yet</p>
          ) : (
            <div className="space-y-4">
              {myProducts.map((product) => (
                <div key={product._id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-lg">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.title} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-gray-400 text-2xl">📦</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{product.title}</h3>
                    <p className="text-sm text-gray-500">{product.category}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      <span>${product.price}</span>
                      <span>{product.downloads} downloads</span>
                      <span>⭐ {product.rating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* My Purchases */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Purchases</h2>
          {myPurchases === undefined ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          ) : myPurchases.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No purchases yet</p>
          ) : (
            <div className="space-y-4">
              {myPurchases.map((order) => (
                <div key={order._id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-lg">
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    {order.product?.imageUrl ? (
                      <img src={order.product.imageUrl} alt={order.product.title} className="w-full h-full object-cover rounded-lg" />
                    ) : (
                      <span className="text-gray-400 text-2xl">📦</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{order.product?.title}</h3>
                    <p className="text-sm text-gray-500">{order.product?.category}</p>
                    <p className="text-sm text-gray-500">${order.amount}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sales History */}
      {mySales && mySales.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6 mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Sales</h2>
          <div className="space-y-4">
            {mySales.map((sale) => (
              <div key={sale._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg">
                <div>
                  <h3 className="font-medium text-gray-900">{sale.product?.title}</h3>
                  <p className="text-sm text-gray-500">Sold to {sale.buyerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-green-600">${sale.amount}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(sale._creationTime).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
