import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const create = mutation({
  args: {
    productId: v.id("products"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const product = await ctx.db.get(args.productId);
    if (!product) throw new Error("Product not found");

    if (product.sellerId === userId) {
      throw new Error("Cannot buy your own product");
    }

    // Check if user already owns this product
    const existingOrder = await ctx.db
      .query("orders")
      .withIndex("by_buyer", (q) => q.eq("buyerId", userId))
      .filter((q) => 
        q.and(
          q.eq(q.field("productId"), args.productId),
          q.eq(q.field("status"), "completed")
        )
      )
      .first();

    if (existingOrder) {
      throw new Error("You already own this product");
    }

    const orderId = await ctx.db.insert("orders", {
      buyerId: userId,
      sellerId: product.sellerId,
      productId: args.productId,
      amount: product.price,
      status: "completed", // In a real app, this would be "pending" until payment
    });

    // Update product download count
    await ctx.db.patch(args.productId, {
      downloads: product.downloads + 1,
    });

    // Update seller profile
    const sellerProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", product.sellerId))
      .unique();

    if (sellerProfile) {
      await ctx.db.patch(sellerProfile._id, {
        totalSales: sellerProfile.totalSales + 1,
        totalEarnings: sellerProfile.totalEarnings + product.price,
      });
    }

    return orderId;
  },
});

export const myPurchases = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_buyer", (q) => q.eq("buyerId", userId))
      .filter((q) => q.eq(q.field("status"), "completed"))
      .collect();

    return Promise.all(
      orders.map(async (order) => {
        const product = await ctx.db.get(order.productId);
        return {
          ...order,
          product: {
            ...product,
            imageUrl: product?.imageId ? await ctx.storage.getUrl(product.imageId) : null,
          },
        };
      })
    );
  },
});

export const mySales = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const orders = await ctx.db
      .query("orders")
      .withIndex("by_seller", (q) => q.eq("sellerId", userId))
      .filter((q) => q.eq(q.field("status"), "completed"))
      .collect();

    return Promise.all(
      orders.map(async (order) => {
        const product = await ctx.db.get(order.productId);
        const buyer = await ctx.db.get(order.buyerId);
        return {
          ...order,
          product,
          buyerName: buyer?.name || "Unknown",
        };
      })
    );
  },
});

export const getDownloadUrl = query({
  args: { productId: v.id("products") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if user owns this product
    const order = await ctx.db
      .query("orders")
      .withIndex("by_buyer", (q) => q.eq("buyerId", userId))
      .filter((q) => 
        q.and(
          q.eq(q.field("productId"), args.productId),
          q.eq(q.field("status"), "completed")
        )
      )
      .first();

    if (!order) {
      throw new Error("You don't own this product");
    }

    const product = await ctx.db.get(args.productId);
    if (!product?.fileId) {
      throw new Error("No file available for download");
    }

    return await ctx.storage.getUrl(product.fileId);
  },
});
