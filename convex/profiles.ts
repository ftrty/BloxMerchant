import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getOrCreate = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      const user = await ctx.db.get(userId);
      // This is a query, so we can't insert. Return a default profile structure.
      return {
        _id: "temp" as any,
        _creationTime: Date.now(),
        userId,
        displayName: user?.name || "Developer",
        isVerified: false,
        totalSales: 0,
        totalEarnings: 0,
        rating: 0,
        reviewCount: 0,
        avatarUrl: null,
      };
    }

    return {
      ...profile,
      avatarUrl: profile?.avatarId ? await ctx.storage.getUrl(profile.avatarId) : null,
    };
  },
});

export const createProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existingProfile) return existingProfile._id;

    const user = await ctx.db.get(userId);
    return await ctx.db.insert("userProfiles", {
      userId,
      displayName: user?.name || "Developer",
      isVerified: false,
      totalSales: 0,
      totalEarnings: 0,
      rating: 0,
      reviewCount: 0,
    });
  },
});

export const update = mutation({
  args: {
    displayName: v.string(),
    bio: v.optional(v.string()),
    avatarId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) {
      return await ctx.db.insert("userProfiles", {
        userId,
        displayName: args.displayName,
        bio: args.bio,
        avatarId: args.avatarId,
        isVerified: false,
        totalSales: 0,
        totalEarnings: 0,
        rating: 0,
        reviewCount: 0,
      });
    }

    await ctx.db.patch(profile._id, {
      displayName: args.displayName,
      bio: args.bio,
      avatarId: args.avatarId,
    });

    return profile._id;
  },
});
