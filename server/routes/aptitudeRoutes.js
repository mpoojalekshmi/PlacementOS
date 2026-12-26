import express from "express";

import {
    createSession,
    getSessions,
    getSessionById,
    updateSession,
    deleteSession,
    getAptitudeStats,
    getWeakTopics,
    getPracticeHistory
} from "../controllers/aptitudeController.js";

import {
    createSessionValidator,
    updateSessionValidator,
    sessionIdValidator,
    sessionQueryValidator,
    weakTopicValidator
} from "../validators/aptitudeValidator.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Protect all aptitude routes
router.use(protect);

// Statistics
router.get("/stats", getAptitudeStats);

// Weak topics
router.get(
    "/weak-topics",
    weakTopicValidator,
    getWeakTopics
);

// Daily practice history
router.get("/history", getPracticeHistory);

// Create session
router.post(
    "/",
    createSessionValidator,
    createSession
);

// Get all sessions
router.get(
    "/",
    sessionQueryValidator,
    getSessions
);

// Get single session
router.get(
    "/:id",
    sessionIdValidator,
    getSessionById
);

// Update session
router.patch(
    "/:id",
    sessionIdValidator,
    updateSessionValidator,
    updateSession
);

// Delete session
router.delete(
    "/:id",
    sessionIdValidator,
    deleteSession
);

export default router;
