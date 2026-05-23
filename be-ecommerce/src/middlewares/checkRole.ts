import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "../types/express.d";

export const checkRole = (roles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!user.isAdmin) {
      return res
        .status(403)
        .json({ message: "Forbidden - Admin access required" });
    }

    if (user.role && !roles.includes(user.role)) {
      return res.status(403).json({ message: "Forbidden - Insufficient role" });
    }

    next();
  };
};
