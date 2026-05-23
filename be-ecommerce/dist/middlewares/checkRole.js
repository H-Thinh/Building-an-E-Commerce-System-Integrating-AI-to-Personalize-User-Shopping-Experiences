"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRole = void 0;
const checkRole = (roles) => {
    return (req, res, next) => {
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
exports.checkRole = checkRole;
