
import express from "express";

import {
    getDashboard,
    getDashboardReadiness,
    getDashboardWeeklyActivity,
    getDashboardActivities
} from "../controllers/dashboardController.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// All dashboard routes require authentication
router.use(protect);

// Complete dashboard
router.get("/", getDashboard);

// Placement readiness
router.get(
    "/readiness",
    getDashboardReadiness
);

// Weekly study activity
router.get(
    "/weekly-activity",
    getDashboardWeeklyActivity
);

// Recent activities
router.get(
    "/activities",
    getDashboardActivities
);

export default router;
