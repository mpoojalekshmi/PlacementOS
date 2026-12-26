import { body, param, query } from "express-validator";

const statuses = [
    "Wishlist",
    "Applied",
    "Shortlisted",
    "Assessment",
    "Interview",
    "Offered",
    "Rejected",
    "Withdrawn"
];

const jobTypes = [
    "Full-time",
    "Internship",
    "Part-time",
    "Contract"
];

const optionalFields = () => [
    body("location")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 }),

    body("jobType")
        .optional()
        .isIn(jobTypes)
        .withMessage("Invalid job type"),

    body("status")
        .optional()
        .isIn(statuses)
        .withMessage("Invalid application status"),

    body("appliedDate")
        .optional()
        .isISO8601({ strict: true })
        .withMessage("Invalid applied date")
        .toDate(),

    body("deadline")
        .optional({ values: "null" })
        .isISO8601({ strict: true })
        .withMessage("Invalid deadline")
        .toDate(),

    body("interviewDate")
        .optional({ values: "null" })
        .isISO8601({ strict: true })
        .withMessage("Invalid interview date")
        .toDate(),

    body("salary")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 }),

    body("jobLink")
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
        .withMessage("Enter a valid HTTP or HTTPS URL"),

    body("notes")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 2000 })
];

// Validation for creating applications
export const createApplicationValidator = [
    body("company")
        .isString()
        .withMessage("Company must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Company name is required")
        .isLength({ max: 100 }),

    body("role")
        .isString()
        .withMessage("Role must be a string")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Job role is required")
        .isLength({ max: 100 }),

    ...optionalFields()
];

// Validation for updating applications
export const updateApplicationValidator = [
    body("company")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .isLength({ max: 100 }),

    body("role")
        .optional()
        .isString()
        .bail()
        .trim()
        .notEmpty()
        .isLength({ max: 100 }),

    ...optionalFields()
];

// Validate MongoDB ObjectId
export const applicationIdValidator = [
    param("id")
        .isMongoId()
        .withMessage("Invalid application ID")
];

// Validate filtering and pagination
export const applicationQueryValidator = [
    query("status")
        .optional()
        .isIn(statuses)
        .withMessage("Invalid application status"),

    query("search")
        .optional()
        .isString()
        .bail()
        .trim()
        .isLength({ max: 100 }),

    query("page")
        .optional()
        .isInt({ min: 1, max: 100000 })
        .withMessage("Invalid page number")
        .toInt(),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("Limit must be between 1 and 100")
        .toInt()
];
