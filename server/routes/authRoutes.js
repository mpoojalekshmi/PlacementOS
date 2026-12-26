
import express from "express";

import {
    registerUser,
    loginUser,
    getMe,
    updateProfile,
    changePassword
} from "../controllers/authController.js";

import {
    registerValidator,
    loginValidator,
    updateProfileValidator,
    changePasswordValidator
} from "../validators/authValidator.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

import {
    authLimiter,
    accountLimiter
} from "../middlewares/rateLimiter.js";

const router = express.Router();

// Public routes
router.post(
    "/register",
    authLimiter,
    registerValidator,
    registerUser
);

router.post(
    "/login",
    authLimiter,
    loginValidator,
    loginUser
);

// Protected routes
router.get(
    "/me",
    protect,
    getMe
);

router.patch(
    "/profile",
    accountLimiter,
    protect,
    updateProfileValidator,
    updateProfile
);

router.patch(
    "/change-password",
    accountLimiter,
    protect,
    changePasswordValidator,
    changePassword
);

export default router;
