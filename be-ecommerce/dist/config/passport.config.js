"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const passport_1 = __importDefault(require("passport"));
const passport_google_oauth20_1 = require("passport-google-oauth20");
const PrismaClient_1 = __importDefault(require("../PrismaClient"));
passport_1.default.use(new passport_google_oauth20_1.Strategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
}, async (_accessToken, _refreshToken, profile, done) => {
    try {
        console.log("🔍 Google OAuth - Profile received:", {
            id: profile.id,
            email: profile.emails?.[0]?.value,
            name: profile.displayName,
        });
        const email = profile.emails?.[0]?.value;
        const avatar = profile.photos?.[0]?.value ?? "";
        const name = profile.displayName;
        const googleId = profile.id;
        if (!email) {
            console.error("❌ Google OAuth - No email found");
            return done(new Error("Không lấy được email từ Google"), undefined);
        }
        // Tìm user theo googleId trước
        let user = await PrismaClient_1.default.user.findUnique({ where: { googleId } });
        console.log("🔍 User found by googleId:", user ? "Yes" : "No");
        if (!user) {
            // Tìm theo email (user đã đăng ký bằng email/password)
            user = await PrismaClient_1.default.user.findUnique({ where: { email } });
            console.log("🔍 User found by email:", user ? "Yes" : "No");
            if (user) {
                // Liên kết googleId vào tài khoản cũ
                console.log("🔗 Linking Google account to existing user");
                user = await PrismaClient_1.default.user.update({
                    where: { id: user.id },
                    data: { googleId, avatar: user.avatar || avatar },
                });
            }
            else {
                // Tạo tài khoản mới qua Google
                console.log("✨ Creating new user via Google");
                user = await PrismaClient_1.default.user.create({
                    data: {
                        name,
                        email,
                        googleId,
                        avatar,
                        password: "",
                        is_verifyEmail: true, // Google đã xác thực email
                    },
                });
                console.log("✅ New user created:", user.id);
            }
        }
        console.log("✅ Google OAuth - Success, user ID:", user.id);
        return done(null, user);
    }
    catch (error) {
        console.error("❌ Google OAuth - Error:", error);
        return done(error, undefined);
    }
}));
exports.default = passport_1.default;
