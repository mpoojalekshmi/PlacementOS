import {
    body,
    param,
    query
} from "express-validator";

import {
    categories,
    topics,
    difficulties
} from "../models/AptitudeSession.js";

const optionalFields = () => [
    body("difficulty")
        .optional()
        .isString()
        .bail()
        .isIn(difficulties)
        .withMessage("Invalid difficulty"),

    body("practiceDate")
        .optional()
        .isISO8601({ strict: true })
        .withMessage("Invalid practice date")
        .bail()
        .toDate()
        .custom((value) => {
            if (value > new Date()) {
                throw new Error(
                    "Practice date cannot be in the future"
                );
            }

            return true;
        }),

    body("source")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 200 }),

    body("notes")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 5000 })
];

const sessionFields = () => [
    body("category")
        .isString()
        .bail()
        .isIn(categories)
        .withMessage("Invalid aptitude category"),

    body("topic")
        .isString()
        .bail()
        .isIn(topics)
        .withMessage("Invalid aptitude topic"),

    body("totalQuestions")
        .isInt({ min: 1, max: 10000 })
        .withMessage("Invalid total questions")
        .toInt(),

    body("attemptedQuestions")
        .isInt({ min: 0, max: 10000 })
        .withMessage("Invalid attempted questions")
        .toInt(),

    body("correctAnswers")
        .isInt({ min: 0, max: 10000 })
        .withMessage("Invalid correct answers")
        .toInt(),

    body("durationMinutes")
        .isInt({ min: 1, max: 1440 })
        .withMessage("Duration must be between 1 and 1440 minutes")
        .toInt()
];

// Create session
export const createSessionValidator = [
    ...sessionFields(),
    ...optionalFields()
];

// Update session
export const updateSessionValidator = [
    ...sessionFields().map((field) => field.optional()),
    ...optionalFields()
];

// Validate session ID
export const sessionIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid session ID")
];

// Search, filter and pagination
export const sessionQueryValidator = [
    query("category")
        .optional()
        .isIn(categories),

    query("topic")
        .optional()
        .isIn(topics),

    query("difficulty")
        .optional()
        .isIn(difficulties),

    query("from")
        .optional()
        .isISO8601({ strict: true })
        .bail()
        .toDate(),

    query("to")
        .optional()
        .isISO8601({ strict: true })
        .bail()
        .toDate(),

    query("page")
        .optional()
        .isInt({ min: 1, max: 100000 })
        .toInt(),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .toInt()
];

// Weak topic analysis
export const weakTopicValidator = [
    query("threshold")
        .optional()
        .isInt({ min: 1, max: 100 })
        .toInt(),

    query("minAttempts")
        .optional()
        .isInt({ min: 1, max: 10000 })
        .toInt()
];
