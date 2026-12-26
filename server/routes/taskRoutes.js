import express from "express";

import {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask,
    completeTask,
    getOverdueTasks,
    getStudySchedule,
    getTaskStats
} from "../controllers/taskController.js";

import {
    createTaskValidator,
    updateTaskValidator,
    taskIdValidator,
    completeTaskValidator,
    taskQueryValidator,
    scheduleValidator
} from "../validators/taskValidator.js";

import {
    protect
} from "../middlewares/authMiddleware.js";

const router = express.Router();

// Protect all task routes
router.use(protect);

// Productivity statistics
router.get("/stats", getTaskStats);

// Overdue tasks
router.get("/overdue", getOverdueTasks);

// Daily study schedule
router.get(
    "/schedule",
    scheduleValidator,
    getStudySchedule
);

// Create task
router.post(
    "/",
    createTaskValidator,
    createTask
);

// Get all tasks
router.get(
    "/",
    taskQueryValidator,
    getTasks
);

// Complete task
router.patch(
    "/:id/complete",
    taskIdValidator,
    completeTaskValidator,
    completeTask
);

// Get single task
router.get(
    "/:id",
    taskIdValidator,
    getTaskById
);

// Update task
router.patch(
    "/:id",
    taskIdValidator,
    updateTaskValidator,
    updateTask
);

// Delete task
router.delete(
    "/:id",
    taskIdValidator,
    deleteTask
);

export default router;
