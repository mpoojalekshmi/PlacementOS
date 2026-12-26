import express from "express";

import {
    createApplication,
    getApplications,
    getApplicationById,
    updateApplication,
    deleteApplication
} from "../controllers/applicationController.js";

import {
    createApplicationValidator,
    updateApplicationValidator,
    applicationIdValidator,
    applicationQueryValidator
} from "../validators/applicationValidator.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Protect all application routes
router.use(protect);

// Create application
router.post(
    "/",
    createApplicationValidator,
    createApplication
);

// Get all applications
router.get(
    "/",
    applicationQueryValidator,
    getApplications
);

// Get single application
router.get(
    "/:id",
    applicationIdValidator,
    getApplicationById
);

// Update application
router.patch(
    "/:id",
    applicationIdValidator,
    updateApplicationValidator,
    updateApplication
);

// Delete application
router.delete(
    "/:id",
    applicationIdValidator,
    deleteApplication
);

export default router;
