import express from "express";

import {
    createProblem,
    getProblems,
    getProblemById,
    updateProblem,
    deleteProblem,
    completeRevision,
    getDueRevisions,
    getDSAStats
} from "../controllers/dsaController.js";

import {
    createProblemValidator,
    updateProblemValidator,
    problemIdValidator,
    problemQueryValidator,
    revisionValidator
} from "../validators/dsaValidator.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Protect all DSA routes
router.use(protect);

// Statistics
router.get("/stats", getDSAStats);

// Due revisions
router.get("/revisions", getDueRevisions);

// Create problem
router.post(
    "/",
    createProblemValidator,
    createProblem
);

// Get all problems
router.get(
    "/",
    problemQueryValidator,
    getProblems
);

// Get single problem
router.get(
    "/:id",
    problemIdValidator,
    getProblemById
);

// Update problem
router.patch(
    "/:id",
    problemIdValidator,
    updateProblemValidator,
    updateProblem
);

// Delete problem
router.delete(
    "/:id",
    problemIdValidator,
    deleteProblem
);

// Complete revision
router.post(
    "/:id/revise",
    problemIdValidator,
    revisionValidator,
    completeRevision
);

export default router;
