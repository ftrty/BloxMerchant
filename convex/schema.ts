import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  products: defineTable({
    title: v.string(),
    description: v.string(),
    price: v.number(),
    category: v.string(),
    tags: v.array(v.string()),
    sellerId: v.id("users"),
    imageId: v.optional(v.id("_storage")),
    fileId: v.optional(v.id("_storage")),
    isActive: v.boolean(),
    featured: v.boolean(),
    downloads: v.number(),
    rating: v.number(),
    reviewCount: v.number(),
  })
    .index("by_seller", ["sellerId"])
    .index("by_category", ["category"])
    .index("by_featured", ["featured"])
    .searchIndex("search_products", {
      searchField: "title",
      filterFields: ["category", "isActive"],
    }),

  orders: defineTable({
    buyerId: v.id("users"),
    sellerId: v.id("users"),
    productId: v.id("products"),
    amount: v.number(),
    status: v.string(), // "pending", "completed", "cancelled"
  })
    .index("by_buyer", ["buyerId"])
    .index("by_seller", ["sellerId"])
    .index("by_product", ["productId"]),

  reviews: defineTable({
    productId: v.id("products"),
    buyerId: v.id("users"),
    rating: v.number(),
    comment: v.string(),
  })
    .index("by_product", ["productId"])
    .index("by_buyer", ["buyerId"]),

  userProfiles: defineTable({
    userId: v.id("users"),
    displayName: v.string(),
    bio: v.optional(v.string()),
    avatarId: v.optional(v.id("_storage")),
    isVerified: v.boolean(),
    totalSales: v.number(),
    totalEarnings: v.number(),
    rating: v.number(),
    reviewCount: v.number(),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
