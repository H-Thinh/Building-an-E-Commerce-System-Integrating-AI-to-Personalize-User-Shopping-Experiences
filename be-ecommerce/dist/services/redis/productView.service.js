"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductViewService = void 0;
const redis_config_1 = __importDefault(require("../../config/redis.config"));
/**
 * Redis keys:
 * - product:views:{productId} -> Hash { userId: viewCount }
 * - product:total_views:{productId} -> String (total view count)
 * - user:viewed_products:{userId} -> Set [productId1, productId2, ...]
 */
class ProductViewService {
    /**
     * Track a product view by a user
     */
    static async trackView(userId, productId) {
        const productViewKey = `product:views:${productId}`;
        const totalViewKey = `product:total_views:${productId}`;
        const userViewedKey = `user:viewed_products:${userId}`;
        try {
            // Increment user's view count for this product
            await redis_config_1.default.hincrby(productViewKey, userId.toString(), 1);
            // Increment total view count
            await redis_config_1.default.incr(totalViewKey);
            // Add product to user's viewed set
            await redis_config_1.default.sadd(userViewedKey, productId.toString());
            // Set expiry for user viewed products (30 days)
            await redis_config_1.default.expire(userViewedKey, 30 * 24 * 60 * 60);
        }
        catch (error) {
            console.error("Error tracking product view:", error);
            // Don't throw - view tracking is not critical
        }
    }
    /**
     * Get total views for a product
     */
    static async getTotalViews(productId) {
        try {
            const totalViewKey = `product:total_views:${productId}`;
            const views = await redis_config_1.default.get(totalViewKey);
            return views ? parseInt(views) : 0;
        }
        catch (error) {
            console.error("Error getting total views:", error);
            return 0;
        }
    }
    /**
     * Get user's view count for a product
     */
    static async getUserViewCount(userId, productId) {
        try {
            const productViewKey = `product:views:${productId}`;
            const count = await redis_config_1.default.hget(productViewKey, userId.toString());
            return count ? parseInt(count) : 0;
        }
        catch (error) {
            console.error("Error getting user view count:", error);
            return 0;
        }
    }
    /**
     * Get all products viewed by a user
     */
    static async getUserViewedProducts(userId) {
        try {
            const userViewedKey = `user:viewed_products:${userId}`;
            const productIds = await redis_config_1.default.smembers(userViewedKey);
            return productIds.map((id) => parseInt(id));
        }
        catch (error) {
            console.error("Error getting user viewed products:", error);
            return [];
        }
    }
    /**
     * Get top viewed products
     */
    static async getTopViewedProducts(limit = 10) {
        try {
            // Get all product view keys
            const keys = await redis_config_1.default.keys("product:total_views:*");
            const products = await Promise.all(keys.map(async (key) => {
                const productId = parseInt(key.split(":")[2]);
                const views = await redis_config_1.default.get(key);
                return {
                    productId,
                    views: views ? parseInt(views) : 0,
                };
            }));
            // Sort by views descending and limit
            return products.sort((a, b) => b.views - a.views).slice(0, limit);
        }
        catch (error) {
            console.error("Error getting top viewed products:", error);
            return [];
        }
    }
    /**
     * Clear all views for a product (admin function)
     */
    static async clearProductViews(productId) {
        try {
            const productViewKey = `product:views:${productId}`;
            const totalViewKey = `product:total_views:${productId}`;
            await redis_config_1.default.del(productViewKey);
            await redis_config_1.default.del(totalViewKey);
        }
        catch (error) {
            console.error("Error clearing product views:", error);
            throw error;
        }
    }
    /**
     * Get product view statistics
     */
    static async getProductViewStats(productId) {
        try {
            const productViewKey = `product:views:${productId}`;
            const totalViewKey = `product:total_views:${productId}`;
            const [totalViews, userViews] = await Promise.all([
                redis_config_1.default.get(totalViewKey),
                redis_config_1.default.hgetall(productViewKey),
            ]);
            return {
                totalViews: totalViews ? parseInt(totalViews) : 0,
                uniqueUsers: Object.keys(userViews).length,
            };
        }
        catch (error) {
            console.error("Error getting product view stats:", error);
            return { totalViews: 0, uniqueUsers: 0 };
        }
    }
}
exports.ProductViewService = ProductViewService;
