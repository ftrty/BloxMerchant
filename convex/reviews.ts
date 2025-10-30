import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const create = mutation({
  args: {
    productId: v.id("products"),
    rating: v.number(),
    comment: v.string(),
  },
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
      throw new Error("You must purchase this product to review it");
    }

    // Check if user already reviewed this product
    const existingReview = await ctx.db
      .query("reviews")
      .withIndex("by_buyer", (q) => q.eq("buyerId", userId))
      .filter((q) => q.eq(q.field("productId"), args.productId))
      .first();

    if (existingReview) {
      throw new Error("You have already reviewed this product");
    }

    const reviewId = await ctx.db.insert("reviews", {
      productId: args.productId,
      buyerId: userId,
      rating: args.rating,
      comment: args.comment,
    });

    // Update product rating
    const product = await ctx.db.get(args.productId);
    if (product) {
      const allReviews = await ctx.db
        .query("reviews")
        .withIndex("by_product", (q) => q.eq("productId", args.productId))
        .collect();

      const avgRating = allReviews.reduce((sum, review) => sum + review.rating, 0) / allReviews.length;

      await ctx.db.patch(args.productId, {
        rating: avgRating,
        reviewCount: allReviews.length,
      });
    }

    return reviewId;
  },
});
