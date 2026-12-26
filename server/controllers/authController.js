
import generateToken from "../utils/generateToken.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

import {
    validationResult,
    matchedData
} from "express-validator";

function checkValidation(req, res) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg
            }))
        });

        return false;
    }

    return true;
}

function safeUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };
}

// Register
export const registerUser = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            name,
            email,
            password
        } = matchedData(req);

        const existingUser = await User.findOne({
            email
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            tokenVersion: 0
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: safeUser(user)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        console.error(
            "Registration failed:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Login
export const loginUser = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            email,
            password
        } = matchedData(req);

        const user = await User.findOne({
            email
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(
            user._id.toString(),
            user.tokenVersion ?? 0
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: safeUser(user)
        });

    } catch (error) {
        console.error(
            "Login failed:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get current user
export const getMe = (req, res) => {
    return res.status(200).json({
        success: true,
        user: safeUser(req.user)
    });
};

// Update profile
export const updateProfile = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            name,
            email,
            currentPassword
        } = matchedData(req);

        const user = await User.findById(
            req.user._id
        ).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        const existingUser = await User.findOne({
            email,
            _id: { $ne: user._id }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is already in use"
            });
        }

        const updatedUser =
            await User.findOneAndUpdate(
                {
                    _id: user._id,
                    password: user.password
                },
                {
                    $set: {
                        name,
                        email
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!updatedUser) {
            return res.status(409).json({
                success: false,
                message: "Account changed recently. Please try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: safeUser(updatedUser)
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email is already in use"
            });
        }

        console.error(
            "Profile update failed:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Unable to update profile"
        });
    }
};

// Change password and invalidate sessions
export const changePassword = async (req, res) => {
    try {
        if (!checkValidation(req, res)) return;

        const {
            currentPassword,
            newPassword
        } = matchedData(req);

        const user = await User.findById(
            req.user._id
        ).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        const hashedPassword = await bcrypt.hash(
            newPassword,
            12
        );

        const result = await User.updateOne(
            {
                _id: user._id,
                password: user.password
            },
            {
                $set: {
                    password: hashedPassword
                },

                $inc: {
                    tokenVersion: 1
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(409).json({
                success: false,
                message: "Account changed recently. Please try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please log in again.",
            requiresLogin: true
        });

    } catch (error) {
        console.error(
            "Password change failed:",
            error.name
        );

        return res.status(500).json({
            success: false,
            message: "Unable to change password"
        });
    }
};
