
import { body } from "express-validator";

const nameField = () =>
    body("name")
        .isString()
        .withMessage("Name must be a string")
        .bail()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage("Name must contain 2 to 100 characters");

const emailField = () =>
    body("email")
        .isString()
        .bail()
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address")
        .bail()
        .toLowerCase();

const passwordField = (field, min = 1) =>
    body(field)
        .isString()
        .withMessage("Password must be a string")
        .bail()
        .isLength({ min })
        .withMessage(
            `Password must contain at least ${min} characters`
        )
        .bail()
        .custom((value) => {
            if (Buffer.byteLength(value, "utf8") > 72) {
                throw new Error(
                    "Password must not exceed 72 bytes"
                );
            }

            return true;
        });

// Registration
export const registerValidator = [
    nameField(),
    emailField(),
    passwordField("password", 8)
];

// Login
export const loginValidator = [
    emailField(),
    passwordField("password")
];

// Update profile
export const updateProfileValidator = [
    nameField(),
    emailField(),
    passwordField("currentPassword")
];

// Change password
export const changePasswordValidator = [
    passwordField("currentPassword"),

    passwordField("newPassword", 8)
        .custom((value, { req }) => {
            if (value === req.body.currentPassword) {
                throw new Error(
                    "New password must be different from current password"
                );
            }

            return true;
        }),

    body("confirmPassword")
        .isString()
        .bail()
        .custom((value, { req }) => {
            if (value !== req.body.newPassword) {
                throw new Error("Passwords do not match");
            }

            return true;
        })
];
