import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    featured: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let products;

    if (args.search) {
      products = await ctx.db
        .query("products")
        .withSearchIndex("search_products", (q) =>
          q.search("title", args.search!).eq("isActive", true)
        )
        .collect();
    } else if (args.category) {
      products = await ctx.db
        .query("products")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
    } else if (args.featured) {
      products = await ctx.db
        .query("products")
        .withIndex("by_featured", (q) => q.eq("featured", true))
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
    } else {
      products = await ctx.db
        .query("products")
        .filter((q) => q.eq(q.field("isActive"), true))
        .collect();
    }

    return Promise.all(
      products.map(async (product) => {
        const seller = await ctx.db.get(product.sellerId);
        const sellerProfile = await ctx.db
          .query("userProfiles")
          .withIndex("by_user", (q) => q.eq("userId", product.sellerId))
          .unique();

        return {
          ...product,
          imageUrl: product.imageId ? await ctx.storage.getUrl(product.imageId) : null,
          seller: {
            name: sellerProfile?.displayName || seller?.name || "Unknown",
            isVerified: sellerProfile?.isVerified || false,
          },
        };
      })
    );
  },
});

export const getById = query({
  args: { id: v.id("products") },
  handler: async (ctx, args) => {
    const product = await ctx.db.get(args.id);
    if (!product) return null;

    const seller = await ctx.db.get(product.sellerId);
    const sellerProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", product.sellerId))
      .unique();

    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_product", (q) => q.eq("productId", args.id))
      .collect();

    const reviewsWithUsers = await Promise.all(
      reviews.map(async (review) => {
        const buyer = await ctx.db.get(review.buyerId);
        const buyerProfile = await ctx.db
          .query("userProfiles")
          .withIndex("by_user", (q) => q.eq("userId", review.buyerId))
          .unique();

        return {
          ...review,
          buyerName: buyerProfile?.displayName || buyer?.name || "Anonymous",
        };
      })
    );

    return {
      ...product,
      imageUrl: product.imageId ? await ctx.storage.getUrl(product.imageId) : null,
      seller: {
        name: sellerProfile?.displayName || seller?.name || "Unknown",
        isVerified: sellerProfile?.isVerified || false,
        rating: sellerProfile?.rating || 0,
        totalSales: sellerProfile?.totalSales || 0,
      },
      reviews: reviewsWithUsers,
    };
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    price: v.number(),
    category: v.string(),
    tags: v.array(v.string()),
    imageId: v.optional(v.id("_storage")),
    fileId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("products", {
      ...args,
      sellerId: userId,
      isActive: true,
      featured: false,
      downloads: 0,
      rating: 0,
      reviewCount: 0,
    });
  },
});

export const myProducts = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const products = await ctx.db
      .query("products")
      .withIndex("by_seller", (q) => q.eq("sellerId", userId))
      .collect();

    return Promise.all(
      products.map(async (product) => ({
        ...product,
        imageUrl: product.imageId ? await ctx.storage.getUrl(product.imageId) : null,
      }))
    );
  },
});

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    return await ctx.storage.generateUploadUrl();
  },
});
