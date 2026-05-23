"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPermission = void 0;
const checkPermission = (permissionCode) => {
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
        if (!user.permissions || !user.permissions.includes(permissionCode)) {
            return res
                .status(403)
                .json({ message: "Forbidden - Insufficient permissions" });
        }
        next();
    };
};
exports.checkPermission = checkPermission;
