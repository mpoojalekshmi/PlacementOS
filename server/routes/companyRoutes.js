
import express from "express";

import {
    createCompany,
    getCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany,
    getCompanyStats,

    addRound,
    getRounds,
    getRound,
    updateRound,
    deleteRound,

    addQuestion,
    getQuestions,
    getQuestion,
    updateQuestion,
    deleteQuestion,

    addChecklistItem,
    getChecklist,
    getChecklistItem,
    updateChecklistItem,
    deleteChecklistItem
} from "../controllers/companyController.js";

import {
    createCompanyValidator,
    updateCompanyValidator,
    companyIdValidator,
    itemIdValidator,
    companyQueryValidator,

    createRoundValidator,
    updateRoundValidator,

    createQuestionValidator,
    updateQuestionValidator,

    createChecklistValidator,
    updateChecklistValidator
} from "../validators/companyValidator.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Protect all routes
router.use(protect);

// Statistics
router.get("/stats", getCompanyStats);

// Company profile CRUD
router.post(
    "/",
    createCompanyValidator,
    createCompany
);

router.get(
    "/",
    companyQueryValidator,
    getCompanies
);

router.get(
    "/:id",
    companyIdValidator,
    getCompanyById
);

router.patch(
    "/:id",
    companyIdValidator,
    updateCompanyValidator,
    updateCompany
);

router.delete(
    "/:id",
    companyIdValidator,
    deleteCompany
);

// Recruitment rounds
router.post(
    "/:id/rounds",
    companyIdValidator,
    createRoundValidator,
    addRound
);

router.get(
    "/:id/rounds",
    companyIdValidator,
    getRounds
);

router.get(
    "/:id/rounds/:itemId",
    companyIdValidator,
    itemIdValidator,
    getRound
);

router.patch(
    "/:id/rounds/:itemId",
    companyIdValidator,
    itemIdValidator,
    updateRoundValidator,
    updateRound
);

router.delete(
    "/:id/rounds/:itemId",
    companyIdValidator,
    itemIdValidator,
    deleteRound
);

// Interview questions
router.post(
    "/:id/questions",
    companyIdValidator,
    createQuestionValidator,
    addQuestion
);

router.get(
    "/:id/questions",
    companyIdValidator,
    getQuestions
);

router.get(
    "/:id/questions/:itemId",
    companyIdValidator,
    itemIdValidator,
    getQuestion
);

router.patch(
    "/:id/questions/:itemId",
    companyIdValidator,
    itemIdValidator,
    updateQuestionValidator,
    updateQuestion
);

router.delete(
    "/:id/questions/:itemId",
    companyIdValidator,
    itemIdValidator,
    deleteQuestion
);

// Preparation checklist
router.post(
    "/:id/checklist",
    companyIdValidator,
    createChecklistValidator,
    addChecklistItem
);

router.get(
    "/:id/checklist",
    companyIdValidator,
    getChecklist
);

router.get(
    "/:id/checklist/:itemId",
    companyIdValidator,
    itemIdValidator,
    getChecklistItem
);

router.patch(
    "/:id/checklist/:itemId",
    companyIdValidator,
    itemIdValidator,
    updateChecklistValidator,
    updateChecklistItem
);

router.delete(
    "/:id/checklist/:itemId",
    companyIdValidator,
    itemIdValidator,
    deleteChecklistItem
);

export default router;
