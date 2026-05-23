import redisClient from "../../config/redis.config";

/**
 * Redis keys:
 * - product:views:{productId} -> Hash { userId: viewCount }
 * - product:total_views:{productId} -> String (total view count)
 * - user:viewed_products:{userId} -> Set [productId1, productId2, ...]
 */

export class ProductViewService {
  /**
   * Track a product view by a user
   */
  static async trackView(userId: number, productId: number): Promise<void> {
    const productViewKey = `product:views:${productId}`;
    const totalViewKey = `product:total_views:${productId}`;
    const userViewedKey = `user:viewed_products:${userId}`;

    try {
      // Increment user's view count for this product
      await redisClient.hincrby(productViewKey, userId.toString(), 1);

      // Increment total view count
      await redisClient.incr(totalViewKey);

      // Add product to user's viewed set
      await redisClient.sadd(userViewedKey, productId.toString());

      // Set expiry for user viewed products (30 days)
      await redisClient.expire(userViewedKey, 30 * 24 * 60 * 60);
    } catch (error) {
      console.error("Error tracking product view:", error);
      // Don't throw - view tracking is not critical
    }
  }

  /**
   * Get total views for a product
   */
  static async getTotalViews(productId: number): Promise<number> {
    try {
      const totalViewKey = `product:total_views:${productId}`;
      const views = await redisClient.get(totalViewKey);
      return views ? parseInt(views) : 0;
    } catch (error) {
      console.error("Error getting total views:", error);
      return 0;
    }
  }

  /**
   * Get user's view count for a product
   */
  static async getUserViewCount(
    userId: number,
    productId: number,
  ): Promise<number> {
    try {
      const productViewKey = `product:views:${productId}`;
      const count = await redisClient.hget(
        productViewKey,
        userId.toString(),
      );
      return count ? parseInt(count) : 0;
    } catch (error) {
      console.error("Error getting user view count:", error);
      return 0;
    }
  }

  /**
   * Get all products viewed by a user
   */
  static async getUserViewedProducts(userId: number): Promise<number[]> {
    try {
      const userViewedKey = `user:viewed_products:${userId}`;
      const productIds = await redisClient.smembers(userViewedKey);
      return productIds.map((id: string) => parseInt(id));
    } catch (error) {
      console.error("Error getting user viewed products:", error);
      return [];
    }
  }

  /**
   * Get top viewed products
   */
  static async getTopViewedProducts(limit: number = 10): Promise<
    Array<{ productId: number; views: number }>
  > {
    try {
      // Get all product view keys
      const keys = await redisClient.keys("product:total_views:*");

      const products = await Promise.all(
        keys.map(async (key: string) => {
          const productId = parseInt(key.split(":")[2]);
          const views = await redisClient.get(key);
          return {
            productId,
            views: views ? parseInt(views) : 0,
          };
        }),
      );

      // Sort by views descending and limit
      return products.sort((a: any, b: any) => b.views - a.views).slice(0, limit);
    } catch (error) {
      console.error("Error getting top viewed products:", error);
      return [];
    }
  }

  /**
   * Clear all views for a product (admin function)
   */
  static async clearProductViews(productId: number): Promise<void> {
    try {
      const productViewKey = `product:views:${productId}`;
      const totalViewKey = `product:total_views:${productId}`;

      await redisClient.del(productViewKey);
      await redisClient.del(totalViewKey);
    } catch (error) {
      console.error("Error clearing product views:", error);
      throw error;
    }
  }

  /**
   * Get product view statistics
   */
  static async getProductViewStats(productId: number): Promise<{
    totalViews: number;
    uniqueUsers: number;
  }> {
    try {
      const productViewKey = `product:views:${productId}`;
      const totalViewKey = `product:total_views:${productId}`;

      const [totalViews, userViews] = await Promise.all([
        redisClient.get(totalViewKey),
        redisClient.hgetall(productViewKey),
      ]);

      return {
        totalViews: totalViews ? parseInt(totalViews) : 0,
        uniqueUsers: Object.keys(userViews).length,
      };
    } catch (error) {
      console.error("Error getting product view stats:", error);
      return { totalViews: 0, uniqueUsers: 0 };
    }
  }
}
