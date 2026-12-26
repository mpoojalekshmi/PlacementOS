import {
    body,
    param,
    query
} from "express-validator";

import {
    topics,
    difficulties,
    statuses,
    platforms
} from "../models/Problem.js";

const optionalFields = () => [
    body("platform")
        .optional()
        .isIn(platforms)
        .withMessage("Invalid platform"),

    body("status")
        .optional()
        .isIn(statuses)
        .withMessage("Invalid problem status"),

    body("problemLink")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 2048 })
        .bail()
        .custom((value) => {
            if (value === "") return true;

            try {
                const url = new URL(value);

                return ["http:", "https:"]
                    .includes(url.protocol);
            } catch {
                return false;
            }
        })
        .withMessage("Invalid problem URL"),

    body("notes")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 5000 }),

    body("timeComplexity")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 }),

    body("spaceComplexity")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 }),

    body("revisionRequired")
        .optional()
        .isBoolean({ strict: true })
        .withMessage("Revision must be true or false"),

    body("nextRevisionAt")
        .optional({ values: "null" })
        .isISO8601({ strict: true })
        .withMessage("Invalid revision date")
        .toDate()
];

// Create problem validation
export const createProblemValidator = [
    body("title")
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Problem title is required")
        .isLength({ max: 200 }),

    body("topic")
        .isIn(topics)
        .withMessage("Invalid DSA topic"),

    body("difficulty")
        .isIn(difficulties)
        .withMessage("Invalid difficulty level"),

    ...optionalFields()
];

// Update problem validation
export const updateProblemValidator = [
    body("title")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .isLength({ max: 200 }),

    body("topic")
        .optional()
        .isIn(topics)
        .withMessage("Invalid DSA topic"),

    body("difficulty")
        .optional()
        .isIn(difficulties)
        .withMessage("Invalid difficulty level"),

    ...optionalFields()
];

// Validate problem ID
export const problemIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid problem ID")
];

// Validate search and filtering
export const problemQueryValidator = [
    query("topic")
        .optional()
        .isIn(topics),

    query("difficulty")
        .optional()
        .isIn(difficulties),

    query("status")
        .optional()
        .isIn(statuses),

    query("platform")
        .optional()
        .isIn(platforms),

    query("revisionRequired")
        .optional()
        .isIn(["true", "false"])
        .toBoolean(),

    query("search")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 200 }),

    query("page")
        .optional()
        .isInt({ min: 1, max: 100000 })
        .toInt(),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .toInt()
];

// Validate revision completion
export const revisionValidator = [
    body("nextRevisionAt")
        .optional({ values: "null" })
        .isISO8601({ strict: true })
        .withMessage("Invalid next revision date")
        .toDate()
];
