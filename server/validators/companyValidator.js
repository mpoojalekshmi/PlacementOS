import {
    body,
    param,
    query
} from "express-validator";

import {
    priorities,
    roundStatuses,
    questionCategories,
    difficulties
} from "../models/Company.js";

// Reusable string validator
const textField = (field, max, min = 1) =>
    body(field)
        .isString()
        .bail()
        .trim()
        .isLength({ min, max })
        .withMessage(`Invalid ${field}`);

// Company profile fields
const companyRequired = () => [
    textField("name", 150, 2),
    textField("role", 150)
];

const companyOptional = () => [
    textField("location", 200, 0).optional(),

    textField("description", 3000, 0).optional(),

    textField("eligibility", 2000, 0).optional(),

    textField("expectedPackage", 200, 0).optional(),

    textField("notes", 5000, 0).optional(),

    body("website")
        .optional()
        .isString()
        .bail()
        .isLength({ max: 500 })
        .bail()
        .custom(value => {
            if (value === "") return true;

            try {
                const url = new URL(value);

                return ["http:", "https:"]
                    .includes(url.protocol);
            } catch {
                return false;
            }
        })
        .withMessage("Invalid website URL"),

    body("priority")
        .optional()
        .isIn(priorities),

    body("targetDate")
        .optional()
        .custom(value => {
            if (value === null) return true;

            if (typeof value !== "string") {
                throw new Error("Invalid target date");
            }

            return true;
        })
        .bail()
        .if(value => value !== null)
        .isISO8601({ strict: true })
        .bail()
        .toDate()
];

export const createCompanyValidator = [
    ...companyRequired(),
    ...companyOptional()
];

export const updateCompanyValidator = [
    ...companyRequired().map(
        field => field.optional()
    ),
    ...companyOptional()
];

// Company ID validation
export const companyIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid company ID")
];

// Embedded item ID validation
export const itemIdValidator = [
    param("itemId")
        .isMongoId()
        .withMessage("Invalid item ID")
];

// Recruitment rounds
const roundRequired = () => [
    textField("name", 150),

    body("order")
        .isInt({ min: 1, max: 100 })
        .toInt()
];

const roundOptional = () => [
    textField("description", 2000, 0).optional(),

    body("status")
        .optional()
        .isIn(roundStatuses)
];

export const createRoundValidator = [
    ...roundRequired(),
    ...roundOptional()
];

export const updateRoundValidator = [
    ...roundRequired().map(
        field => field.optional()
    ),
    ...roundOptional()
];

// Interview questions
const questionRequired = () => [
    textField("question", 2000),

    body("category")
        .isIn(questionCategories)
];

const questionOptional = () => [
    textField("answer", 10000, 0).optional(),

    body("difficulty")
        .optional()
        .isIn(difficulties),

    body("isPractised")
        .optional()
        .custom(value => {
            if (typeof value !== "boolean") {
                throw new Error(
                    "isPractised must be a boolean"
                );
            }

            return true;
        })
];

export const createQuestionValidator = [
    ...questionRequired(),
    ...questionOptional()
];

export const updateQuestionValidator = [
    ...questionRequired().map(
        field => field.optional()
    ),
    ...questionOptional()
];

// Preparation checklist
const checklistRequired = () => [
    textField("title", 200)
];

const checklistOptional = () => [
    body("isCompleted")
        .optional()
        .custom(value => {
            if (typeof value !== "boolean") {
                throw new Error(
                    "isCompleted must be a boolean"
                );
            }

            return true;
        })
];

export const createChecklistValidator = [
    ...checklistRequired(),
    ...checklistOptional()
];

export const updateChecklistValidator = [
    ...checklistRequired().map(
        field => field.optional()
    ),
    ...checklistOptional()
];

// Filtering and pagination
export const companyQueryValidator = [
    query("priority")
        .optional()
        .isIn(priorities),

    query("page")
        .optional()
        .isInt({ min: 1, max: 100000 })
        .toInt(),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .toInt()
];
