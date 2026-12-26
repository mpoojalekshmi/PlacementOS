import {
    body,
    param,
    query
} from "express-validator";

import {
    taskCategories,
    taskPriorities,
    taskStatuses
} from "../models/Task.js";

const requiredFields = () => [
    body("title")
        .isString()
        .bail()
        .trim()
        .isLength({ min: 3, max: 200 })
        .withMessage("Title must contain 3 to 200 characters"),

    body("category")
        .isString()
        .bail()
        .isIn(taskCategories)
        .withMessage("Invalid task category")
];

const optionalFields = () => [
    body("description")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 3000 }),

    body("priority")
        .optional()
        .isIn(taskPriorities)
        .withMessage("Invalid priority"),

    body("status")
        .optional()
        .isIn(taskStatuses)
        .withMessage("Invalid task status"),

    body("estimatedMinutes")
        .optional()
        .isInt({ min: 0, max: 10080 })
        .toInt(),

    body("actualMinutes")
        .optional()
        .isInt({ min: 0, max: 10080 })
        .toInt(),

    ...[
        "scheduledStart",
        "scheduledEnd",
        "dueDate"
    ].map((field) =>
        body(field)
            .optional()
            .custom((value) => {
                if (value === null) return true;

                if (typeof value !== "string") {
                    throw new Error("Invalid date");
                }

                return true;
            })
            .bail()
            .if((value) => value !== null)
            .isISO8601({ strict: true })
            .withMessage("Invalid date format")
            .bail()
            .toDate()
    )
];

// Create task
export const createTaskValidator = [
    ...requiredFields(),
    ...optionalFields()
];

// Update task
export const updateTaskValidator = [
    ...requiredFields().map((field) => field.optional()),
    ...optionalFields()
];

// Validate task ID
export const taskIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid task ID")
];

// Complete task
export const completeTaskValidator = [
    body("actualMinutes")
        .optional()
        .isInt({ min: 0, max: 10080 })
        .toInt()
];

// Filtering and pagination
export const taskQueryValidator = [
    query("category")
        .optional()
        .isIn(taskCategories),

    query("priority")
        .optional()
        .isIn(taskPriorities),

    query("status")
        .optional()
        .isIn(taskStatuses),

    query("page")
        .optional()
        .isInt({ min: 1, max: 100000 })
        .toInt(),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .toInt()
];

// Study schedule date
export const scheduleValidator = [
    query("date")
        .optional()
        .isString()
        .bail()
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("Use YYYY-MM-DD format")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Invalid calendar date")
];
