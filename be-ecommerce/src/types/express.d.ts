import { JwtPayload } from "jsonwebtoken";

// Extend Express Request to include our custom user
declare global {
  namespace Express {
    interface User extends JwtPayload {
      userId: number;
      username: string;
      email: string;
      avatar: string;
      points: number;
      isAdmin: boolean;
      role?: string;
      permissions?: string[];
    }

    interface Request {
      user?: User;
    }
  }
}

// Export for use in other files
export interface AuthenticatedRequest extends Express.Request {
  user?: Express.User;
}
